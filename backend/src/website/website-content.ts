import { BadRequestException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import defaults from './defaults.json' with { type: 'json' };

export const sectionDefaults = defaults;
export type SectionKey = keyof typeof sectionDefaults;
export type ContentObject = Record<string, unknown>;

export const supplementTemplate = {
  heading: '', body: '', image: '', altText: '', linkLabel: '', link: '',
};

export function isSectionKey(key: string): key is SectionKey {
  return Object.hasOwn(sectionDefaults, key);
}

function isRecord(value: unknown): value is ContentObject {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function invalid(path: string, message: string): never {
  throw new BadRequestException(`${path}: ${message}`);
}

export function checkValue(value: unknown, template: unknown, path: string, restoring = false): Prisma.InputJsonValue {
  if (typeof template === 'boolean') {
    if (typeof value !== 'boolean') invalid(path, 'select true or false.');
    return value;
  }
  if (typeof template === 'string') {
    if (typeof value !== 'string' || value.length > 12000 || value.includes('\0')) {
      invalid(path, 'enter valid text up to 12,000 characters.');
    }
    const key = path.split('.').at(-1) ?? '';
    if (value && /^(image\d*|link\d*|formLink|actionLink)$/.test(key)) {
      if (value !== value.trim() || /[\\\s\u0000-\u001f\u007f]/.test(value)) invalid(path, 'enter a valid URL.');
      const local = /^\/(?!\/)/.test(value);
      const web = URL.canParse(value) && /^https?:\/\//i.test(value);
      const link = !key.startsWith('image') && /^(#|mailto:|tel:)/i.test(value);
      if (!local && !web && !link) invalid(path, 'use a website path, HTTPS URL, or supported link.');
    }
    return value;
  }
  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length > 150) invalid(path, 'use a list of up to 150 entries.');
    const itemTemplate = template[0] ?? supplementTemplate;
    return value.map((item, i) => checkValue(item, itemTemplate, `${path}[${i + 1}]`, restoring));
  }
  if (isRecord(template)) {
    if (!isRecord(value)) invalid(path, 'enter a section with the supported fields.');
    if (!restoring && Object.keys(value).some(key => !Object.hasOwn(template, key))) {
      invalid(path, 'contains an unsupported field.');
    }
    return Object.fromEntries(Object.entries(template).map(([key, sample]) => [
      key,
      checkValue(restoring && !Object.hasOwn(value, key) ? sample : value[key], sample, `${path}.${key}`, restoring),
    ]));
  }
  return invalid(path, 'unsupported content type.');
}

export function sectionTemplate(key: SectionKey) {
  const { visible, fields } = sectionDefaults[key];
  return {
    visible,
    fields,
    ...('supplements' in sectionDefaults[key] && { supplements: [] }),
  };
}

export function checkSection(key: SectionKey, input: unknown, restoring = false) {
  const content = checkValue(input, sectionTemplate(key), key, restoring) as Prisma.InputJsonObject;
  if (key === 'noticesList') {
    const entries = (content.fields as { entries: { slug: string; title: string }[] }).entries;
    const slugs = new Set<string>();
    for (const [index, item] of entries.entries()) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) || item.slug.length > 120 || !item.title.trim()) {
        invalid(`Notice ${index + 1}`, 'provide a title and a URL slug using lowercase letters, numbers, and hyphens.');
      }
      if (slugs.has(item.slug)) invalid(`Notice ${index + 1}`, 'the URL slug must be unique.');
      slugs.add(item.slug);
    }
  }
  return content;
}
