import { BadRequestException, NotFoundException } from '@nestjs/common';
import { failure } from '../common/api-response.js';
import catalogJson from './content-catalog.json' with { type: 'json' };

export type ContentValue = string | number | boolean | ContentValue[] | { [key: string]: ContentValue };
export type ContentField = {
  label: string;
  type: 'text' | 'multiline' | 'image' | 'link' | 'collection';
  value: ContentValue;
  columns?: string[];
};
export type PageDefinition = {
  label: string;
  path: string;
  groups: Record<string, { label: string; fields: Record<string, ContentField> }>;
};
type PageSection = { id: string; heading: string; text: string; image: string; description: string };
export type PageContent = { fields: Record<string, ContentValue>; hidden: string[]; sections: PageSection[] };

export const catalog: Record<string, PageDefinition> = catalogJson as Record<string, PageDefinition>;
export const blankPage: PageContent = { fields: {}, hidden: [], sections: [] };

export function lookupPage(key: string) {
  if (!Object.hasOwn(catalog, key)) throw new NotFoundException(failure('Unknown website page.'));
  return catalog[key];
}

function bad(message: string): never {
  throw new BadRequestException(failure(message));
}

function plainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function https(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function safeImage(value: string) {
  return https(value) || /^\/(assets|figma|uploads)\/[a-z0-9_./-]+\.(png|webp|avif|jpe?g|gif|svg)$/i.test(value) && !value.split('/').includes('..');
}

function safeLink(value: string) {
  return https(value) || /^\/(?![/\\])[^\\\s]*$|^#[\w-]*$|^mailto:[\w.+-]+@[\w.-]+$|^tel:\+?[\d-]{6,18}$/i.test(value);
}

function stringValue(value: unknown, label: string, max: number, type = 'text') {
  if (typeof value !== 'string' || value.length > max || value.includes('\0'))
    bad(`${label} must be text of at most ${max} characters.`);
  if (value && type === 'image' && !safeImage(value)) bad(`${label} must be a public photo URL.`);
  if (value && type === 'link' && !safeLink(value)) bad(`${label} must be a safe website, email or telephone link.`);
  return value;
}

function nestedStringKind(label: string) {
  if (/^(photo|image|cover|src)$/i.test(label)) return 'image';
  if (/^(link|url|href)$/i.test(label)) return 'link';
  return 'text';
}

function checkValue(template: ContentValue, value: unknown, label: string, columns?: string[]): ContentValue {
  if (typeof template === 'string') {
    return stringValue(value, label, 4000, nestedStringKind(label));
  }
  if (typeof template === 'boolean') {
    if (typeof value !== 'boolean') bad(`${label} must be on or off.`);
    return value;
  }
  if (typeof template === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) bad(`${label} must be a number.`);
    return value;
  }
  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length > 60) bad(`${label} allows up to 60 items.`);
    const sample = template[0];
    if (Array.isArray(sample) && columns) {
      return value.map((row) => {
        if (!Array.isArray(row) || row.length !== columns.length) bad(`${label} contains an invalid row.`);
        return columns.map((column, index) => checkValue(sample[index], row[index], column));
      });
    }
    return value.map((item) => checkValue(sample, item, label));
  }
  if (!plainObject(value) || Object.keys(value).some((key) => !Object.hasOwn(template, key))) {
    bad(`${label} contains an unsupported item field.`);
  }
  return Object.fromEntries(Object.entries(template).map(([key, item]) => [
    key, checkValue(item, value[key], key),
  ]));
}

export function validatePageContent(key: string, input: unknown): PageContent {
  const page = lookupPage(key);
  if (!plainObject(input) || !plainObject(input.fields) || !Array.isArray(input.hidden) || !Array.isArray(input.sections) ||
      Object.keys(input).some((name) => !['fields', 'hidden', 'sections'].includes(name)) ||
      JSON.stringify(input).length > 160000) bad('The page content is invalid or too large.');
  const known = new Map<string, ContentField>(Object.entries(page.groups).flatMap(([groupKey, group]) =>
    Object.entries(group.fields).map(([fieldKey, field]) => [`${groupKey}.${fieldKey}`, field] as const)));
  const fields: Record<string, ContentValue> = {};
  for (const [name, value] of Object.entries(input.fields)) {
    const field = known.get(name);
    if (!field) bad('The page contains an unknown content field.');
    fields[name] = field.type === 'collection' ? checkValue(field.value, value, field.label, field.columns)
      : stringValue(value, field.label, field.type === 'multiline' ? 12000 : 2000, field.type);
  }
  if (input.hidden.some((name) => typeof name !== 'string' || !Object.hasOwn(page.groups, name)) ||
      new Set(input.hidden).size !== input.hidden.length) bad('One or more hidden sections are invalid.');
  if (input.sections.length > 15 || key === 'shared' && input.sections.length) bad('This page does not accept that many additional sections.');
  const ids = new Set<string>();
  const sections = input.sections.map((section) => {
    if (!plainObject(section) || Object.keys(section).some((name) => !['id','heading','text','image','description'].includes(name)))
      bad('One or more additional sections are invalid.');
    const id = stringValue(section.id,'Section ID',36);
    if (!/^[a-z0-9-]{1,36}$/.test(id) || ids.has(id)) bad('Additional section IDs must be unique.');
    ids.add(id);
    const heading = stringValue(section.heading,'Heading',180);
    const text = stringValue(section.text,'Section text',8000);
    const image = stringValue(section.image,'Section photo',2000,'image');
    const description = stringValue(section.description,'Image description',300);
    if (!heading.trim() && !text.trim() && !image) bad('Add content to the new section or remove it.');
    if (image && !description.trim()) bad('Describe the photo in the new section.');
    return { id, heading, text, image, description };
  });
  return { fields, hidden: input.hidden as string[], sections };
}
