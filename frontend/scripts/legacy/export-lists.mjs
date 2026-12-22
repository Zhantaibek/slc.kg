// Exports the news list pages WordPress renders (blog index and its pages, monthly archives,
// categories, tags) for each language: src/content/lists/manifest.json with each list's SEO tags and
// headline, plus snapshots of their content holder for the tests (src/test/fixtures/lists/).
// Which posts a list shows is computed from src/content/posts (run export-posts.mjs first).
//
//   node scripts/legacy/export-lists.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { pageHead, rewriteUrl } from './page-head.mjs';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const POSTS = path.join(ROOT, 'src', 'content', 'posts');
const OUT = path.join(ROOT, 'src', 'content', 'lists');
const FIXTURES = path.join(ROOT, 'src', 'test', 'fixtures', 'lists');
/** The posts page of each language (page_for_posts and its translations). */
const BLOG_PAGE = { ru: 1571, en: 4116, ky: 4199 };
const PREFIX = { ru: '/ru', en: '/en', ky: '' };
const PER_PAGE = 10; // posts_per_page

const posts = JSON.parse(fs.readFileSync(path.join(POSTS, 'manifest.json'), 'utf8')).map((e) => JSON.parse(fs.readFileSync(path.join(POSTS, e.lang, `${e.wpId}.json`), 'utf8')));

async function permalink(id) {
  const res = await fetch(`${LEGACY_ORIGIN}/?page_id=${id}`, { redirect: 'manual' });
  return new URL(res.headers.get('location'), LEGACY_ORIGIN).pathname;
}

/** Inside <div class="btContentHolder"> … <!-- /contentHolder -->. */
function holderInner(html) {
  const open = '<div class="btContentHolder">';
  const s = html.indexOf(open);
  const e = html.indexOf('<!-- /contentHolder -->', s);
  if (s < 0 || e < 0) return null;
  return rewriteUrl(html.slice(s + open.length, html.lastIndexOf('</div>', e)));
}

// ---- which lists ----
const lists = [];
const paged = (base, n, desc) => {
  for (let p = 1; p <= Math.max(1, Math.ceil(n / PER_PAGE)); p++) lists.push({ ...desc, page: p, url: p === 1 ? base : `${base}page/${p}/` });
};
for (const lang of ['ru', 'en', 'ky']) {
  const mine = posts.filter((p) => p.lang === lang);
  paged(await permalink(BLOG_PAGE[lang]), mine.length, { lang, kind: 'blog', key: '' });
  const months = [...new Set(mine.map((p) => p.date.slice(0, 7)))];
  for (const ym of months) paged(`${PREFIX[lang]}/${ym.slice(0, 4)}/${ym.slice(5, 7)}/`, mine.filter((p) => p.date.startsWith(ym)).length, { lang, kind: 'month', key: ym });
  const cats = new Map(mine.flatMap((p) => p.categories.map((c) => [c.slug, c])));
  for (const [slug] of cats) paged(`${PREFIX[lang]}/category/${slug}/`, mine.filter((p) => p.categories.some((c) => c.slug === slug)).length, { lang, kind: 'category', key: slug });
  const tags = new Map(mine.flatMap((p) => p.tags.map((t) => [t.slug, t])));
  for (const [slug] of tags) paged(`${PREFIX[lang]}/tag/${slug}/`, mine.filter((p) => p.tags.some((t) => t.slug === slug)).length, { lang, kind: 'tag', key: slug });
}

// ---- fetch ----
const manifest = [];
let i = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (i < lists.length) {
      const l = lists[i++];
      const res = await fetch(LEGACY_ORIGIN + l.url);
      if (!res.ok) {
        console.log(`${l.lang} ${l.url}: HTTP ${res.status}, skipped`);
        continue;
      }
      const html = await res.text();
      const id = createHash('sha1').update(l.url).digest('hex').slice(0, 12);
      const inner = holderInner(html);
      if (inner) {
        fs.mkdirSync(path.join(FIXTURES, l.lang), { recursive: true });
        fs.writeFileSync(path.join(FIXTURES, l.lang, `${id}.html`), inner);
      }
      manifest.push({ id, ...l, fixture: !!inner, head: pageHead(html) });
      console.log(`${l.lang} ${decodeURIComponent(l.url)} -> ${id}`);
    }
  }),
);
manifest.sort((a, b) => a.lang.localeCompare(b.lang) || a.url.localeCompare(b.url));
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log(`lists: ${manifest.length} of ${lists.length}`);
