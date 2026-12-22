// Exports WordPress' "page not found" page for each language: src/content/notFound.json with its SEO
// tags, <html>/<body> attributes and the content area (theme template 404.php, settings from the theme
// options: background image, texts, home link).
//
//   node scripts/legacy/export-404.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pageHead, rewriteUrl } from './page-head.mjs';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const ROOT = path.resolve(import.meta.dirname, '..', '..');
/** Any URL that does not exist, under each language's prefix. */
const PROBE = { ky: '/no-such-page-404/', ru: '/ru/no-such-page-404/', en: '/en/no-such-page-404/' };
const WRAP = '<div class="btContentWrap btClear">';
const WRAP_END = '</div><!-- /contentWrap -->';

const out = {};
for (const [lang, url] of Object.entries(PROBE)) {
  const res = await fetch(LEGACY_ORIGIN + url, { redirect: 'manual' });
  if (res.status !== 404) throw new Error(`${url}: expected 404, got ${res.status}`);
  const html = await res.text();
  const a = html.indexOf(WRAP);
  const b = html.indexOf(WRAP_END, a);
  if (a < 0 || b < 0) throw new Error(`${url}: content area not found`);
  const contentArea = rewriteUrl(html.slice(a, b + '</div>'.length)).replace(/<!--[\s\S]*?-->/g, '');
  const { contentPrefix, ...head } = pageHead(html);
  out[lang] = { head, contentArea };
  console.log(lang, url, contentArea.length);
}
fs.writeFileSync(path.join(ROOT, 'src', 'content', 'notFound.json'), JSON.stringify(out, null, 1) + '\n');
