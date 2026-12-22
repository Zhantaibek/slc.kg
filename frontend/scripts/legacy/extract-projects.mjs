// One-off extraction of the "completed projects" tiles from the legacy WordPress site
// into src/content/projects.ts. After that the TS file is the source of truth (until a CMS replaces it).
//
//   node scripts/legacy/extract-projects.mjs
//
// WordPress renders these tiles only through AJAX (action bt_bb_get_tiles_portfolio, 6 latest
// "portfolio" posts). The raw responses are also saved as test fixtures, so the equivalence test
// compares the rewritten component with exactly what WordPress returned.
import fs from 'node:fs';
import path from 'node:path';
import { parseFragment } from 'parse5';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.join(ROOT, 'src', 'content', 'projects.ts');
const FIXTURES = path.join(ROOT, 'src', 'test', 'fixtures', 'portfolio-tiles');
const LANGS = ['ky', 'ru', 'en'];

const attr = (n, name) => (n.attrs || []).find((a) => a.name === name)?.value;
const text = (n) => (n.nodeName === '#text' ? n.value : (n.childNodes || []).map(text).join(''));
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
function findAll(n, pred, out = []) {
  if (pred(n)) out.push(n);
  for (const c of n.childNodes || []) findAll(c, pred, out);
  return out;
}
const find = (n, pred) => findAll(n, pred)[0];
const localUrl = (u) => u.replace(/^https?:\/\/(localhost:8080|slc\.kg|test\.slc\.kg)/, '');

// The nonce is per action, not per page; take it from the Russian home page.
const home = await (await fetch(`${LEGACY_ORIGIN}/ru/home/`)).text();
const nonce = /data-bt-nonce="([^"]+)"/.exec(home)?.[1];
if (!nonce) throw new Error('no data-bt-nonce on /ru/home/');

/** The AJAX request the theme script makes (bt_bb_portfolio_tiles.js). */
async function tiles(lang, number, category = '') {
  const body = new URLSearchParams({
    action: 'bt_bb_get_tiles_portfolio',
    number: String(number),
    format: '',
    category,
    show: '%7B%22excerpt%22%3Atrue%2C%22title%22%3Atrue%7D',
    'bt-nonce': nonce,
    lang,
  });
  const html = await (await fetch(`${LEGACY_ORIGIN}/wp-admin/admin-ajax.php`, { method: 'POST', body })).text();
  if (!html.startsWith('<div>')) throw new Error(`${lang}: unexpected response ${html.slice(0, 80)}`);
  return html;
}

/** Category filter of each language's projects page, in its order (from the page snapshot). */
const PROJECTS_PAGE = { ky: 'биздин-ишке-ашырылган-долбоорлор', ru: 'case-tiles-three-columns', en: 'our-completed-projects' };
function categoriesOf(lang) {
  const html = fs.readFileSync(path.join(ROOT, 'src', 'test', 'fixtures', 'pages', lang, `${PROJECTS_PAGE[lang]}.html`), 'utf8');
  const spans = findAll(parseFragment(html), (n) => hasClass(n, 'bt_bb_masonry_portfolio_tiles_filter_item'));
  return spans.slice(1).map((s) => ({ slug: attr(s, 'data-category-portfolio'), name: text(s) })); // [0] is "All"
}

fs.mkdirSync(FIXTURES, { recursive: true });
const projects = {};
const categories = {};
for (const lang of LANGS) {
  // Home page tiles (6 latest), kept as the fixture of the home equivalence test.
  fs.writeFileSync(path.join(FIXTURES, `${lang}.html`), await tiles(lang, 6));
  // Every project, newest first, with its categories.
  const html = await tiles(lang, 1000);
  categories[lang] = categoriesOf(lang);
  const members = {};
  for (const c of categories[lang]) {
    const items = findAll(parseFragment(await tiles(lang, 1000, c.slug)), (n) => hasClass(n, 'bt_bb_project_title'));
    members[c.slug] = new Set(items.map((t) => localUrl(attr(find(t, (n) => n.tagName === 'a'), 'href'))));
  }

  const items = findAll(parseFragment(html), (n) => hasClass(n, 'bt_bb_grid_item'));
  projects[lang] = items.map((item) => {
    const format = attr(item, 'class').split(/\s+/).find((c) => c.startsWith('bt_bb_tile_format'));
    if (format !== 'bt_bb_tile_format11') throw new Error(`${lang}: unsupported tile format ${format}`);
    const title = find(item, (n) => hasClass(n, 'bt_bb_project_title'));
    const href = localUrl(attr(find(title, (n) => n.tagName === 'a'), 'href'));
    return {
      title: text(title),
      href,
      categories: categories[lang].filter((c) => members[c.slug].has(href)).map((c) => c.slug),
      image: localUrl(attr(item, 'data-src')),
      imageFull: localUrl(attr(item, 'data-src-full')),
      hw: Number(attr(item, 'data-hw')),
      excerpt: text(find(item, (n) => hasClass(n, 'bt_bb_project_excerpt'))),
    };
  });
}

fs.writeFileSync(
  OUT,
  `// Completed projects ("portfolio" posts) per language, newest first, with their categories.
// Extracted once from WordPress by scripts/legacy/extract-projects.mjs; edit by hand from now on.
import type { Lang, Project, ProjectCategory } from './types';

export const projects: Record<Lang, Project[]> = ${JSON.stringify(projects, null, 2)};

/** Categories in the order of the projects page filter. */
export const projectCategories: Record<Lang, ProjectCategory[]> = ${JSON.stringify(categories, null, 2)};
`,
);
console.log(`projects: ${LANGS.map((l) => `${l} ${projects[l].length} (${categories[l].length} categories)`).join(', ')} -> ${path.relative(ROOT, OUT)}`);
