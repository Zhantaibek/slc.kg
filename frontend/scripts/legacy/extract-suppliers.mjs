// One-off extraction of the supplier registries (plugin "suppliers-tables", post type supplier_table)
// into src/content/suppliers.ts. After that the TS file is the source of truth. Read-only.
//
//   node scripts/legacy/extract-suppliers.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { phpUnserialize } from './php-unserialize.mjs';

const DB_CONTAINER = process.env.DB_CONTAINER || 'slc-local-db-1';
const OUT = path.resolve(import.meta.dirname, '..', '..', 'src', 'content', 'suppliers.ts');
const query = (sql) =>
  execFileSync('docker', ['exec', DB_CONTAINER, 'mariadb', '-uroot', '-proot', '--raw', '-N', '-B', '-e', sql], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const hex = (sql) => Buffer.from(query(sql).trim(), 'hex').toString('utf8');

const ids = query(`SELECT ID FROM slc_db.wp_posts WHERE post_type='supplier_table' AND post_status='publish' ORDER BY ID`).trim().split('\n').map(Number);
const meta = (id, key) => hex(`SELECT HEX(meta_value) FROM slc_db.wp_postmeta WHERE post_id=${id} AND meta_key='${key}' LIMIT 1`);

const tables = {};
for (const id of ids) {
  const raw = meta(id, '_suppliers');
  const rows = raw ? phpUnserialize(raw) : [];
  tables[id] = {
    title: hex(`SELECT HEX(post_title) FROM slc_db.wp_posts WHERE ID=${id}`),
    // The plugin's defaults when a header is empty.
    headers: {
      name: meta(id, '_header_name') || 'Название',
      description: meta(id, '_header_description') || 'Описание',
      phone: meta(id, '_header_phone') || 'Телефон',
      link: meta(id, '_header_link') || 'Ссылка',
    },
    rows: (Array.isArray(rows) ? rows : Object.values(rows)).map((r) => ({ name: r.name ?? '', description: r.description ?? '', phone: r.phone ?? '', link: r.link ?? '' })),
  };
}

fs.writeFileSync(
  OUT,
  `// Supplier registries (one table per language), shown by the [suppliers_table id=…] shortcode.
// Extracted once from WordPress by scripts/legacy/extract-suppliers.mjs; edit by hand from now on.

export type SupplierRow = { name: string; description: string; phone: string; link: string };
export type SupplierTable = {
  title: string;
  headers: { name: string; description: string; phone: string; link: string };
  rows: SupplierRow[];
};

export const supplierTables: Record<number, SupplierTable> = ${JSON.stringify(tables, null, 2)};
`,
);
console.log(`supplier tables: ${ids.map((id) => `#${id} ${tables[id].rows.length} rows`).join(', ')}`);
