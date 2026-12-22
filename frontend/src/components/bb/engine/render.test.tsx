import fs from 'node:fs';
import path from 'node:path';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import { boldBuilderNormalization, normalizedHtml, type NormalizeOptions } from '@/test/html';
import { BbSection } from './BbSection';
import type { Lang } from '@/content/types';
import { parseShortcodes } from './shortcodes.mjs';
import { homePage, sectionsOf } from '@/content/pages';

// Every imported section component, by language and file name (Section01…).
const legacy = import.meta.glob<{ default: ComponentType }>('/src/legacy/generated/*/home/sections/Section*.tsx', { eager: true });
const legacySection = (lang: string, i: number) => legacy[`/src/legacy/generated/${lang}/home/sections/Section${String(i + 1).padStart(2, '0')}.tsx`].default;

// React's server renderer adds <link rel="preload"> for images; hoisted into <head> in a page.
const normalization: NormalizeOptions = {
  ...boldBuilderNormalization,
  dropElement: (attrs) =>
    boldBuilderNormalization.dropElement!(attrs) || (attrs.some((a) => a.name === 'rel' && a.value === 'preload') && attrs.some((a) => a.name === 'as' && a.value === 'image')),
};

const pageOf = homePage as Record<string, (typeof homePage)['ru']>;

/** Sections (0-based) the engine renders exactly as WordPress; grows as elements are added. */
const pages = [
  { lang: 'ky', content: sectionsOf(homePage.ky), sections: [0, 1, 2, 3, 4, 7] },
  { lang: 'ru', content: sectionsOf(homePage.ru), sections: [0, 1, 2, 3, 4, 7] },
  { lang: 'en', content: sectionsOf(homePage.en), sections: [0, 1, 2, 3, 4, 7, 8, 9] },
];

describe.each(pages)('home $lang', ({ lang, sections }) => {
  it.each(sections)('section %i matches WordPress markup', (i) => {
    const actual = normalizedHtml(<>{<BbSection page={pageOf[lang]} lang={lang as Lang} index={i} />}</>, normalization);
    const Legacy = legacySection(lang, i);
    const expected = normalizedHtml(<Legacy />, normalization);
    if (process.env.BB_DUMP && actual !== expected) {
      fs.writeFileSync(path.join(process.env.BB_DUMP, `${lang}-${i}-actual.html`), actual.replace(/></g, '>\n<'));
      fs.writeFileSync(path.join(process.env.BB_DUMP, `${lang}-${i}-expected.html`), expected.replace(/></g, '>\n<'));
    }
    expect(actual).toBe(expected);
  });
});

describe('shortcode parser', () => {
  it('nests enclosing shortcodes and keeps text', () => {
    expect(parseShortcodes('a[x k="v" n=1][y/][z q=\'w\']t[/z][/x]b')).toEqual([
      'a',
      { tag: 'x', atts: { k: 'v', n: '1' }, children: [{ tag: 'y', atts: {} }, { tag: 'z', atts: { q: 'w' }, children: ['t'] }] },
      'b',
    ]);
  });
  it('treats unclosed shortcodes as self-closing', () => {
    expect(parseShortcodes('[x][y]t[/x]')).toEqual([{ tag: 'x', atts: {}, children: [{ tag: 'y', atts: {} }, 't'] }]);
  });
  it('leaves [[escaped]] shortcodes as text', () => {
    expect(parseShortcodes('[[x]]')).toEqual(['[x]']);
  });
});

// BB_REPORT=<file>: status of every home section (matches / differs / unsupported element), for planning.
describe.runIf(process.env.BB_REPORT)('engine coverage report', () => {
  it('reports', () => {
    for (const { lang, content } of pages) {
      const status = content.map((_, i) => {
        try {
          const actual = normalizedHtml(<>{<BbSection page={pageOf[lang]} lang={lang as Lang} index={i} />}</>, normalization);
          const Legacy = legacySection(lang, i);
          return `${i}:${actual === normalizedHtml(<Legacy />, normalization) ? 'OK' : 'DIFF'}`;
        } catch (e) {
          return `${i}:${(e as Error).message.replace('Bold Builder: not supported yet: ', '')}`;
        }
      });
      fs.appendFileSync(process.env.BB_REPORT!, `${lang} ${status.join(' | ')}\n`);
    }
  });
});
