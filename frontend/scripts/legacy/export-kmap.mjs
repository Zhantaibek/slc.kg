// Exports the data of the Kyrgyzstan map plugin (kyrgyzstan-map-plugin): the places (post type
// kmap_ayyl_aymak, with their code and leasing figures) and the region/district hierarchy (taxonomy
// kmap_hierarchy) → src/content/kmap.json. Also saves WordPress' AJAX answers for the test
// (src/test/fixtures/kmap/). Raw meta values are kept: the plugin converts them with floatval().
//
//   node scripts/legacy/export-kmap.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DB_CONTAINER = process.env.DB_CONTAINER || 'slc-local-db-1';
const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const ROOT = path.resolve(import.meta.dirname, '..', '..');
const FIXTURES = path.join(ROOT, 'src', 'test', 'fixtures', 'kmap');

const query = (sql) =>
  execFileSync('docker', ['exec', DB_CONTAINER, 'mariadb', '-uroot', '-proot', '--raw', '-N', '-B', '-e', sql], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const rows = (sql) => query(sql).replace(/\n$/, '').split('\n').filter(Boolean).map((l) => l.split('\t'));

const terms = rows(`
  SELECT t.term_id, tt.term_taxonomy_id, t.name, tt.parent FROM slc_db.wp_terms t
  JOIN slc_db.wp_term_taxonomy tt ON tt.term_id = t.term_id AND tt.taxonomy = 'kmap_hierarchy'
  ORDER BY t.term_id`).map(([id, ttId, name, parent]) => ({ id: +id, ttId: +ttId, name, parent: +parent }));
const byTt = new Map(terms.map((t) => [t.ttId, t.id]));

// WP_Query's default order: post_date DESC (ties: as the database returns them, here by ID DESC).
const places = rows(`
  SELECT ID, post_title, post_date FROM slc_db.wp_posts
  WHERE post_type = 'kmap_ayyl_aymak' AND post_status = 'publish' ORDER BY post_date DESC, ID DESC`).map(([id, title, date]) => ({
  id: +id,
  title,
  date,
  terms: [],
  meta: {},
}));
const byId = new Map(places.map((p) => [p.id, p]));
for (const [id, tt] of rows(`SELECT object_id, term_taxonomy_id FROM slc_db.wp_term_relationships`)) {
  const p = byId.get(+id);
  if (p && byTt.has(+tt)) p.terms.push(byTt.get(+tt));
}
for (const [id, key, value] of rows(`
  SELECT m.post_id, m.meta_key, m.meta_value FROM slc_db.wp_postmeta m
  JOIN slc_db.wp_posts p ON p.ID = m.post_id AND p.post_type = 'kmap_ayyl_aymak'
  WHERE m.meta_key NOT LIKE '\\_%' ORDER BY m.meta_id`)) {
  // get_post_meta(…, true): the first value of the key.
  const meta = byId.get(+id)?.meta;
  if (meta && !(key in meta)) meta[key] = value ?? '';
}

fs.writeFileSync(
  path.join(ROOT, 'src', 'content', 'kmap.json'),
  JSON.stringify({ terms: terms.map(({ ttId, ...t }) => t), places: places.map(({ date, ...p }) => p) }, null, 1) + '\n',
);
console.log(`${places.length} places, ${terms.length} terms`);

// WordPress' answers: the whole country, each region and district, and the place lists of districts.
fs.mkdirSync(FIXTURES, { recursive: true });
const ajax = async (params) => {
  const res = await fetch(`${LEGACY_ORIGIN}/wp-admin/admin-ajax.php?${new URLSearchParams(params)}`);
  return { params, status: res.status, body: await res.text() };
};
const answers = [await ajax({ action: 'kmap_get_stats', level: 'country', name: 'Кыргызстан', code: '' })];
for (const t of terms) {
  const level = t.parent === 0 ? 'region' : 'district';
  answers.push(await ajax({ action: 'kmap_get_stats', level, name: t.name, code: '' }));
  if (level === 'district') answers.push(await ajax({ action: 'kmap_get_ayyl_aymaks', district: t.name, code: '' }));
}
for (const p of places.slice(0, 10)) answers.push(await ajax({ action: 'kmap_get_stats', level: 'ayyl_aymak', name: p.title, code: p.meta.code ?? '' }));
answers.push(await ajax({ action: 'kmap_get_stats', level: 'unknown', name: 'x', code: '' }));
fs.writeFileSync(path.join(FIXTURES, 'ajax.json'), JSON.stringify(answers, null, 1) + '\n');
console.log(`${answers.length} AJAX answers saved`);
