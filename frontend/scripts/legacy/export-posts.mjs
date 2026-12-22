// Exports the news posts from the WordPress database: src/content/posts/<lang>/<id>.json plus
// src/content/posts/manifest.json, and the attachments they use (merged into src/content/media.json).
// For each post the area WordPress renders inside the content holder (article, previous/next
// links, sidebar) is saved as a test fixture: src/test/fixtures/posts/<lang>/<id>.html.
//
//   node scripts/legacy/export-posts.mjs            # news posts -> src/content/posts
//   node scripts/legacy/export-posts.mjs portfolio  # projects   -> src/content/cases
//
// Read-only: the database is queried and WordPress pages are fetched.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pageHead, rewriteUrl } from './page-head.mjs';
import { phpUnserialize } from './php-unserialize.mjs';

const DB_CONTAINER = process.env.DB_CONTAINER || 'slc-local-db-1';
const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const UPLOADS = process.env.UPLOADS_DIR || path.resolve(import.meta.dirname, '..', '..', '..', '..', 'slc.kg', 'wp-content', 'uploads');
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const TYPE = process.argv[2] === 'portfolio' ? 'portfolio' : 'post';
const DIR = TYPE === 'post' ? 'posts' : 'cases';
const CATEGORY = TYPE === 'post' ? 'category' : 'portfolio_category';
const OUT = path.join(ROOT, 'src', 'content', DIR);
const FIXTURES = path.join(ROOT, 'src', 'test', 'fixtures', DIR);

const query = (sql) =>
  execFileSync('docker', ['exec', DB_CONTAINER, 'mariadb', '-uroot', '-proot', '--raw', '-N', '-B', '-e', sql], {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
const rows = (sql) => query(sql).replace(/\n$/, '').split('\n').filter(Boolean).map((l) => l.split('\t'));
// Columns that may contain newlines/tabs are fetched one by one, hex-encoded.
const text = (sql) => Buffer.from(query(sql).trim(), 'hex').toString('utf8');

const posts = rows(`
  SELECT p.ID, t.slug, p.post_date, p.post_name FROM slc_db.wp_posts p
  JOIN slc_db.wp_term_relationships tr ON tr.object_id = p.ID
  JOIN slc_db.wp_term_taxonomy tt ON tt.term_taxonomy_id = tr.term_taxonomy_id AND tt.taxonomy = 'language'
  JOIN slc_db.wp_terms t ON t.term_id = tt.term_id
  WHERE p.post_type = '${TYPE}' AND p.post_status = 'publish' ORDER BY p.post_date DESC, p.ID DESC`).map(([id, lang, date, slug]) => ({
  id: Number(id),
  lang,
  date,
  slug,
}));

const terms = rows(`
  SELECT tr.object_id, tt.taxonomy, t.term_id, t.slug, t.name, tt.count FROM slc_db.wp_term_relationships tr
  JOIN slc_db.wp_term_taxonomy tt ON tt.term_taxonomy_id = tr.term_taxonomy_id AND tt.taxonomy IN ('${CATEGORY}', 'post_tag')
  JOIN slc_db.wp_terms t ON t.term_id = tt.term_id`);
const thumbs = new Map(rows(`SELECT post_id, meta_value FROM slc_db.wp_postmeta WHERE meta_key = '_thumbnail_id'`).map(([p, v]) => [Number(p), Number(v)]));
// Theme gallery shown above the text (one row per image, in order).
const gallery = new Map();
for (const [p, v] of rows(`SELECT post_id, meta_value FROM slc_db.wp_postmeta WHERE meta_key = 'boldthemes_theme_images' ORDER BY meta_id`)) {
  if (!gallery.has(Number(p))) gallery.set(Number(p), []);
  gallery.get(Number(p)).push(Number(v));
}

async function permalink(id) {
  const res = await fetch(`${LEGACY_ORIGIN}/?p=${id}`, { redirect: 'manual' });
  const loc = res.headers.get('location');
  if (!loc) throw new Error(`post ${id}: no redirect (${res.status})`);
  return new URL(loc, LEGACY_ORIGIN).pathname;
}

/** Inside <div class="btContentHolder"> … <!-- /contentHolder -->. */
function holderInner(html) {
  const open = '<div class="btContentHolder">';
  const s = html.indexOf(open);
  const e = html.indexOf('<!-- /contentHolder -->', s);
  if (s < 0 || e < 0) return null;
  return rewriteUrl(html.slice(s + open.length, html.lastIndexOf('</div>', e)));
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}

const manifest = [];
await pool(posts, 4, async (p) => {
  p.url = await permalink(p.id);
  const html = await (await fetch(LEGACY_ORIGIN + p.url)).text();
  const term = (tax) =>
    terms.filter(([o, t]) => Number(o) === p.id && t === tax).map(([, , id, slug, name, count]) => ({ id: Number(id), slug, name, count: Number(count) }));
  const post = {
    wpId: p.id,
    lang: p.lang,
    url: p.url,
    date: p.date,
    title: text(`SELECT HEX(post_title) FROM slc_db.wp_posts WHERE ID=${p.id}`),
    content: text(`SELECT HEX(post_content) FROM slc_db.wp_posts WHERE ID=${p.id}`),
    thumbnail: thumbs.get(p.id) ?? null,
    gallery: gallery.get(p.id) ?? [],
    categories: term(CATEGORY),
    tags: term('post_tag'),
    head: pageHead(html),
  };
  fs.mkdirSync(path.join(OUT, p.lang), { recursive: true });
  fs.writeFileSync(path.join(OUT, p.lang, `${p.id}.json`), JSON.stringify(post, null, 1) + '\n');
  const inner = holderInner(html);
  if (inner) {
    fs.mkdirSync(path.join(FIXTURES, p.lang), { recursive: true });
    fs.writeFileSync(path.join(FIXTURES, p.lang, `${p.id}.html`), inner);
  }
  manifest.push({ wpId: p.id, lang: p.lang, url: p.url, date: p.date, fixture: !!inner });
  console.log(`${p.lang} #${p.id} ${decodeURIComponent(p.url)}${inner ? '' : '  (no snapshot)'}`);
});
manifest.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.wpId - a.wpId));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');

// ---- media: thumbnails and images in post content, merged into media.json ----
const mediaFile = path.join(ROOT, 'src', 'content', 'media.json');
const media = JSON.parse(fs.readFileSync(mediaFile, 'utf8'));
const ids = new Set([...thumbs.entries()].filter(([p]) => posts.some((x) => x.id === p)).map(([, v]) => v));
for (const [p, list] of gallery) if (posts.some((x) => x.id === p)) list.forEach((v) => ids.add(v));
for (const p of posts) {
  const c = JSON.parse(fs.readFileSync(path.join(OUT, p.lang, `${p.id}.json`), 'utf8')).content;
  for (const m of c.matchAll(/wp-image-(\d+)/g)) ids.add(Number(m[1]));
}
const missing = [...ids].filter((id) => !media[id]);
if (missing.length) {
  for (const [id, title, excerpt, mime] of rows(`SELECT ID, post_title, post_excerpt, post_mime_type FROM slc_db.wp_posts WHERE post_type='attachment' AND ID IN (${missing.join(',')})`)) {
    media[id] = { title, excerpt, mime, alt: '' };
  }
  for (const [id, key, value] of rows(
    `SELECT post_id, meta_key, meta_value FROM slc_db.wp_postmeta WHERE post_id IN (${missing.join(',')}) AND meta_key IN ('_wp_attached_file','_wp_attachment_metadata','_wp_attachment_image_alt')`,
  )) {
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
  for (const id of missing) {
    const m = media[id];
    if (!m?.file) continue;
    m.sizes ??= {};
    const dir = path.posix.dirname(m.file);
    const files = [path.posix.basename(m.file), ...Object.values(m.sizes).map((s) => s.file)];
    m.webp = [...new Set(files.filter((f) => fs.existsSync(path.join(UPLOADS, dir, `${f}.webp`))))];
  }
  fs.writeFileSync(mediaFile, JSON.stringify(media, null, 1) + '\n');
}
console.log(`posts: ${manifest.length} (${manifest.filter((m) => m.fixture).length} with snapshot); media +${missing.length}`);
