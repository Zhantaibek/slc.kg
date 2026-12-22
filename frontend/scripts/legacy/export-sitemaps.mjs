// Exports Yoast SEO's XML sitemaps and robots.txt: src/content/sitemaps.json. Used without WordPress behind
// (LEGACY_ORIGIN=none, see src/app/bb-sitemap); with WordPress behind they are proxied live.
// The WordPress address is replaced by {{SITE}} (https://host) and {{HOST}} (protocol-relative XSL link).
//
//   node scripts/legacy/export-sitemaps.mjs
import fs from 'node:fs';
import path from 'node:path';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const host = new URL(LEGACY_ORIGIN).host;

async function get(url) {
  const res = await fetch(LEGACY_ORIGIN + url, { redirect: 'manual' });
  if (res.status !== 200) throw new Error(`${url}: ${res.status}`);
  return res.text();
}
const placeholders = (s) => s.replaceAll(LEGACY_ORIGIN, '{{SITE}}').replaceAll(`//${host}`, '//{{HOST}}');

const index = await get('/sitemap_index.xml');
const files = { sitemap_index: placeholders(index) };
for (const [, name] of index.matchAll(/<loc>[^<]*\/([\w-]+-sitemap\d*)\.xml<\/loc>/g)) {
  files[name] = placeholders(await get(`/${name}.xml`));
  console.log(name, files[name].length);
}
const robots = placeholders(await get('/robots.txt'));
fs.writeFileSync(path.join(ROOT, 'src', 'content', 'sitemaps.json'), JSON.stringify({ files, robots }, null, 1) + '\n');

// The stylesheet browsers use to show the sitemaps (static file of the Yoast plugin).
const xsl = path.join(ROOT, 'public', 'wp-content', 'plugins', 'wordpress-seo', 'css', 'main-sitemap.xsl');
fs.mkdirSync(path.dirname(xsl), { recursive: true });
fs.writeFileSync(xsl, await get('/wp-content/plugins/wordpress-seo/css/main-sitemap.xsl'));
