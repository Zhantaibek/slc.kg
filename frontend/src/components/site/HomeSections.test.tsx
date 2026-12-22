import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { homeNews, homeProjects } from '@/content/home';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml, type NormalizeOptions } from '@/test/html';
import { ProjectsSection } from './ProjectsSection';
import { NewsSection } from './NewsSection';
import KySection06 from '@/legacy/generated/ky/home/sections/Section06';
import RuSection06 from '@/legacy/generated/ru/home/sections/Section06';
import EnSection06 from '@/legacy/generated/en/home/sections/Section06';
import KySection07 from '@/legacy/generated/ky/home/sections/Section07';
import RuSection07 from '@/legacy/generated/ru/home/sections/Section07';
import EnSection07 from '@/legacy/generated/en/home/sections/Section07';

// WordPress sends this section with an empty grid and fills it by AJAX. Expected markup:
// the imported section with the AJAX response (saved by scripts/legacy/extract-projects.mjs)
// placed where the script appends it, minus the AJAX request parameters (nonce etc.).
const cases = [
  { lang: 'ky', Legacy: KySection06 },
  { lang: 'ru', Legacy: RuSection06 },
  { lang: 'en', Legacy: EnSection06 },
] as const;

const fixture = (lang: string) =>
  fs
    .readFileSync(path.resolve(import.meta.dirname, '../../test/fixtures/portfolio-tiles', `${lang}.html`), 'utf8')
    .replaceAll('http://localhost:8080', '');

// React's server renderer emits <link rel="preload" as="image"> for each <img>; in a page
// they are hoisted into <head>, so they are not part of the section's markup.
const normalization: NormalizeOptions = {
  ...boldBuilderNormalization,
  dropElement: (attrs) =>
    boldBuilderNormalization.dropElement!(attrs) || (attrs.some((a) => a.name === 'rel' && a.value === 'preload') && attrs.some((a) => a.name === 'as' && a.value === 'image')),
};

const GRID =/(<div class="bt_bb_masonry_portfolio_tiles_content[^"]*")[^>]*>(<div class="bt_bb_grid_sizer"><\/div>)<\/div>/;

describe.each(cases)('projects section $lang', ({ lang, Legacy }) => {
  it('matches WordPress markup after the AJAX tiles are appended', () => {
    const legacy = renderToStaticMarkup(<Legacy />);
    expect(legacy).toMatch(GRID);
    const expected = legacy.replace(GRID, (_, open, sizer) => `${open}>${sizer}${fixture(lang)}</div>`);

    const actual = normalizedHtml(<ProjectsSection content={homeProjects[lang]} />, normalization);
    expect(actual).toBe(normalizeHtml(expected, normalization));
  });
});

// "Latest news" is rendered by WordPress itself: compared with the imported section directly.
describe.each([
  { lang: 'ky', Legacy: KySection07 },
  { lang: 'ru', Legacy: RuSection07 },
  { lang: 'en', Legacy: EnSection07 },
] as const)('news section $lang', ({ lang, Legacy }) => {
  it('matches WordPress markup', () => {
    expect(normalizedHtml(<NewsSection content={homeNews[lang]} />, normalization)).toBe(normalizedHtml(<Legacy />, normalization));
  });
});
