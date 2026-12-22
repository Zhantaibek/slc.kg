// Exports the Bold Builder pages from the WordPress database as JSON trees of shortcodes
// (src/content/pages/<lang>/<name>.json, listed in src/content/pages/manifest.json), plus the
// attachments they use (src/content/media.json). These files are the page content from now on;
// src/components/bb/engine renders them the way the plugin does.
//
// For each page the content area WordPress renders is also saved as a test fixture
// (src/test/fixtures/pages/<lang>/<name>.html): the engine's output is compared with it.
//
//   node scripts/legacy/export-bb-pages.mjs            # all pages
//   node scripts/legacy/export-bb-pages.mjs 1609 3202  # only these ids (manifest is merged)
//
// Read-only: the database is queried, WordPress pages are fetched, uploads are only checked for .webp files.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseShortcodes } from '../../src/components/bb/engine/shortcodes.mjs';
import { phpUnserialize } from './php-unserialize.mjs';
import { pageHead } from './page-head.mjs';

const DB_CONTAINER = process.env.DB_CONTAINER || 'slc-local-db-1';
const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const UPLOADS = process.env.UPLOADS_DIR || path.resolve(import.meta.dirname, '..', '..', '..', '..', 'slc.kg', 'wp-content', 'uploads');
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PAGES_DIR = path.join(ROOT, 'src', 'content', 'pages');
const FIXTURES = path.join(ROOT, 'src', 'test', 'fixtures', 'pages');
const MANIFEST = path.join(PAGES_DIR, 'manifest.json');
/** Home pages keep their established names. */
const HOME = { 3201: 'home', 1609: 'home', 3202: 'home' };

const query = (sql) =>
  execFileSync('docker', ['exec', DB_CONTAINER, 'mariadb', '-uroot', '-proot', '--raw', '-N', '-B', '-e', sql], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
const rows = (sql) => query(sql).replace(/\n$/, '').split('\n').filter(Boolean).map((l) => l.split('\t'));

// ---- which pages ----
const only = process.argv.slice(2).map(Number).filter(Boolean);
const pages = rows(`
  SELECT p.ID, t.slug FROM slc_db.wp_posts p
  JOIN slc_db.wp_term_relationships tr ON tr.object_id = p.ID
  JOIN slc_db.wp_term_taxonomy tt ON tt.term_taxonomy_id = tr.term_taxonomy_id AND tt.taxonomy = 'language'
  JOIN slc_db.wp_terms t ON t.term_id = tt.term_id
  WHERE p.post_type = 'page' AND p.post_status = 'publish' AND p.post_content LIKE '%[bt_bb_section%'
  ${only.length ? `AND p.ID IN (${only.join(',')})` : ''} ORDER BY t.slug, p.ID`).map(([id, lang]) => ({ id: Number(id), lang }));

// ---- URLs: WordPress redirects ?page_id=N to the permalink ----
async function permalink(id) {
  const res = await fetch(`${LEGACY_ORIGIN}/?page_id=${id}`, { redirect: 'manual' });
  const loc = res.headers.get('location');
  if (!loc) throw new Error(`page ${id}: no redirect (${res.status})`);
  return new URL(loc, LEGACY_ORIGIN).pathname;
}
const nameOf = (p) => HOME[p.id] ?? (decodeURIComponent(p.url).replace(/^\/(ru|en|ky)\//, '/').replace(/^\/|\/$/g, '').replace(/\//g, '__') || `page-${p.id}`);

/** The content area WordPress renders: <div class="bt_bb_wrapper">…</div>, origins made root-relative. */
function contentArea(html) {
  const start = html.indexOf('<div class="bt_bb_wrapper"');
  if (start < 0) return null;
  let depth = 0;
  const re = /<div\b|<\/div>/g;
  re.lastIndex = start;
  for (let m; (m = re.exec(html)); ) {
    depth += m[0] === '</div>' ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index + 6).replace(/https?:\/\/(localhost:8080|slc\.kg|test\.slc\.kg)(?=\/)/g, '');
  }
  return null;
}

async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } }));
  return out;
}

const manifest = fs.existsSync(MANIFEST) && only.length ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : [];
const imageIds = new Set();
const collect = (n) => {
  if (typeof n === 'string') return;
  for (const [k, v] of Object.entries(n.atts)) if (/(^|_)image$/.test(k) && /^\d+$/.test(v)) imageIds.add(Number(v));
  (n.children ?? []).forEach(collect);
};

await pool(pages, 4, async (p) => {
  p.url = await permalink(p.id);
  p.name = nameOf(p);
  const content = query(`SELECT post_content FROM slc_db.wp_posts WHERE ID=${p.id}`).replace(/\n$/, '');
  const tree = parseShortcodes(content);
  // Home pages are checked against their imported markup instead (the local Kyrgyz home is broken).
  const res = HOME[p.id] ? null : await fetch(LEGACY_ORIGIN + p.url);
  const pageHtml = res?.ok ? await res.text() : null;
  const area = pageHtml ? contentArea(pageHtml) : null;
  // SEO tags, JSON-LD, <html>/<body> attributes, language switcher links.
  const head = pageHtml ? pageHead(pageHtml) : undefined;
  const out = path.join(PAGES_DIR, p.lang, `${p.name}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify({ wpId: p.id, url: p.url, head, content: tree }, null, 1) + '\n');
  p.fixture = !!area;
  if (area) {
    const f = path.join(FIXTURES, p.lang, `${p.name}.html`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, area);
  }
  console.log(`${p.lang} #${p.id} ${p.url} -> ${p.name}${area || !res ? '' : `  (no WordPress snapshot: HTTP ${res.status})`}`);
});

// Media of every exported page (not only the ones refreshed now).
for (const e of [...manifest.filter((m) => !pages.some((p) => p.id === m.wpId)), ...pages.map((p) => ({ wpId: p.id, lang: p.lang, name: p.name }))]) {
  const f = path.join(PAGES_DIR, e.lang, `${e.name}.json`);
  if (fs.existsSync(f)) JSON.parse(fs.readFileSync(f, 'utf8')).content.forEach(collect);
}
const merged = [...manifest.filter((m) => !pages.some((p) => p.id === m.wpId)), ...pages.map((p) => ({ wpId: p.id, lang: p.lang, url: p.url, name: p.name, fixture: p.fixture }))];
merged.sort((a, b) => a.lang.localeCompare(b.lang) || a.url.localeCompare(b.url));
fs.writeFileSync(MANIFEST, JSON.stringify(merged, null, 1) + '\n');

// ---- media ----
const ids = [...imageIds].sort((a, b) => a - b);
const media = {};
if (ids.length) {
  for (const [id, title, excerpt, mime] of rows(`SELECT ID, post_title, post_excerpt, post_mime_type FROM slc_db.wp_posts WHERE post_type='attachment' AND ID IN (${ids.join(',')})`)) {
    media[id] = { title, excerpt, mime, alt: '' };
  }
  const metas = rows(
    `SELECT post_id, meta_key, meta_value FROM slc_db.wp_postmeta WHERE post_id IN (${ids.join(',')}) AND meta_key IN ('_wp_attached_file','_wp_attachment_metadata','_wp_attachment_image_alt')`,
  );
  for (const [id, key, value] of metas) {
    if (!media[id]) continue;
    if (key === '_wp_attached_file') media[id].file = value;
    if (key === '_wp_attachment_image_alt') media[id].alt = value;
    if (key === '_wp_attachment_metadata') {
      const m = phpUnserialize(value);
      media[id].width = m.width;
      media[id].height = m.height;
      media[id].sizes = Object.fromEntries(Object.entries(m.sizes ?? {}).map(([name, s]) => [name, { file: s.file, width: s.width, height: s.height }]));
    }
  }
  // .webp copies made by EWWW Image Optimizer (served instead of the original where supported).
  for (const m of Object.values(media)) {
    if (!m.file) continue;
    m.sizes ??= {};
    const dir = path.posix.dirname(m.file);
    const files = [path.posix.basename(m.file), ...Object.values(m.sizes).map((s) => s.file)];
    m.webp = [...new Set(files.filter((f) => fs.existsSync(path.join(UPLOADS, dir, `${f}.webp`))))];
  }
  const missing = ids.filter((id) => !media[id]);
  if (missing.length) console.log(`attachments not found: ${missing.join(', ')}`);
}
fs.writeFileSync(path.join(ROOT, 'src', 'content', 'media.json'), JSON.stringify(media, null, 1) + '\n');
console.log(`pages: ${pages.length} exported, manifest ${merged.length}; media: ${Object.keys(media).length} attachments`);
