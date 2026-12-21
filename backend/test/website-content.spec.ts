import { describe, expect, it } from 'vitest';
import { catalog, validatePageContent } from '../src/website/content-catalog.js';

describe('website page content', () => {
  it('accepts the existing editable copy and media for every page', () => {
    for (const [key, page] of Object.entries(catalog)) {
      const fields = Object.fromEntries(Object.entries(page.groups).flatMap(([group, definition]) =>
        Object.entries(definition.fields).map(([name, field]) => [group + '.' + name, field.value])));
      expect(validatePageContent(key, { fields, hidden: [], sections: [] }).fields).toEqual(fields);
    }
  });

  it('supports removing existing copy and collection rows', () => {
    const result = validatePageContent('home', {
      fields: {
        'hero.together-for-better-gi-surgery-in-nepal': '',
        'hero.src-assets-hero-conference-png': '',
        'gallery.photos': [],
      },
      hidden: ['conference'],
      sections: [],
    });
    expect(result.hidden).toEqual(['conference']);
    expect(result.fields['gallery.photos']).toEqual([]);
    expect(result.fields['hero.src-assets-hero-conference-png']).toBe('');
  });

  it('rejects unknown fields and unsafe links, including collection links', () => {
    for (const [page, fields] of [
      ['home', { 'hero.custom-html': '<p>unknown</p>' }],
      ['home', { 'hero.src-assets-hero-conference-png': 'javascript:alert(1)' }],
      ['shared', { 'header.nav-items': [['Offsite', '//example.com']] }],
      ['home', { 'hero.href-conference': '/\\example.com' }],
    ] as const) {
      expect(() => validatePageContent(page, { fields, hidden: [], sections: [] })).toThrow();
    }
  });

  it('requires a description for photos in additional sections', () => {
    const section = { id: 'test-section', heading: 'A section', text: '', image: '/assets/hero-conference.png', description: '' };
    expect(() => validatePageContent('home', { fields: {}, hidden: [], sections: [section] })).toThrow();
    section.description = 'NASG clinicians at a conference';
    expect(validatePageContent('home', { fields: {}, hidden: [], sections: [section] }).sections).toEqual([section]);
  });
});
