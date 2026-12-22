// Exports WordPress' RSS feeds: src/content/feeds.json and feedBodies.json with
//  - links: for each page Next.js serves, the <link rel="alternate" type="application/rss+xml"> tags of its <head>
//    (site feed, comments feed, and the post/category/tag feed where WordPress adds one);
//  - feeds: every feed those tags point to, for running without WordPress (src/app/bb-feed).
// The WordPress address is replaced by {{SITE}}. Run after export-sitemaps.mjs and export-lists.mjs.
//
//   node scripts/legacy/export-feeds.mjs
import fs from 'node:fs';
import path from 'node:path';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const content = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'content', f), 'utf8'));

const { files } = content('sitemaps.json');
const pages = new Set(['/', '/ru/home/', '/en/home-english/']);
for (const xml of Object.values(files)) for (const [, p] of xml.matchAll(/<url>\s*<loc>\{\{SITE\}\}([^<]*)<\/loc>/g)) pages.add(p);
for (const e of content('lists/manifest.json')) pages.add(e.url);

const decode = (s) => s.replace(/&raquo;/g, '»').replace(/&laquo;/g, '«').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"');
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1] ?? '';

/** Runs fn over items, a few requests at a time (WordPress takes seconds per page). */
async function each(items, fn, workers = 4) {
  const queue = [...items];
  await Promise.all(Array.from({ length: workers }, async () => { while (queue.length) await fn(queue.shift()); }));
}

const links = {};
const feedPaths = new Set();
let n = 0;
await each([...pages].sort(), async (p) => {
  const res = await fetch(LEGACY_ORIGIN + p, { redirect: 'manual' });
  if (++n % 50 === 0) console.log(n, 'pages');
  if (res.status !== 200) return; // pages Next.js does not serve (forms, map plugin pages, …)
  const html = await res.text();
  const head = html.slice(0, html.indexOf('</head>'));
  links[p] = [...head.matchAll(/<link [^>]*type="application\/rss\+xml"[^>]*>/g)].map(([tag]) => {
    const href = attr(tag, 'href').replace(LEGACY_ORIGIN, '');
    feedPaths.add(href);
    return { title: decode(attr(tag, 'title')), href };
  });
});

const feeds = {};
await each([...feedPaths], async (p) => {
  const res = await fetch(LEGACY_ORIGIN + p, { redirect: 'manual' });
  // A feed WordPress does not answer (e.g. a redirect) is left to it, or to the 404 page without it.
  if (res.status !== 200) return console.log('skip', res.status, decodeURIComponent(p), res.headers.get('location') ?? '');
  feeds[p] = (await res.text()).replaceAll(LEGACY_ORIGIN, '{{SITE}}');
});
console.log(Object.keys(links).length, 'pages,', Object.keys(feeds).length, 'feeds');
// Links and feed paths (used by every page and src/proxy.ts) apart from the feed bodies (used by the feed route).
const out = (f, v) => fs.writeFileSync(path.join(ROOT, 'src', 'content', f), JSON.stringify(v, null, 1) + '\n');
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
out('feeds.json', { links: sorted(links), paths: Object.keys(sorted(feeds)) });
out('feedBodies.json', sorted(feeds));
