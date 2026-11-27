// One-off extraction of header content (logo, menu, social links) from the legacy WordPress site
// into src/content/header.ts. After that the TS file is the source of truth (until a CMS replaces it).
//
//   node scripts/legacy/extract-header.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from 'parse5';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const DB_CONTAINER = process.env.DB_CONTAINER || 'slc-local-db-1';
const OUT = path.resolve(import.meta.dirname, '..', '..', 'src', 'content', 'header.ts');
const PAGES = { ky: '/', ru: '/ru/home/', en: '/en/home-english/' };

const attr = (n, name) => (n.attrs || []).find((a) => a.name === name)?.value;
const els = (n) => (n.childNodes || []).filter((c) => c.tagName);
const text = (n) => (n.nodeName === '#text' ? n.value : (n.childNodes || []).map(text).join(''));
function find(n, pred) {
  if (pred(n)) return n;
  for (const c of n.childNodes || []) {
    const r = find(c, pred);
    if (r) return r;
  }
  return null;
}
function findAll(n, pred, out = []) {
  if (pred(n)) out.push(n);
  for (const c of n.childNodes || []) findAll(c, pred, out);
  return out;
}
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
const localUrl = (u) => u?.replace(/^https?:\/\/(localhost:8080|slc\.kg|test\.slc\.kg)/, '') ?? null;

// Menu item -> linked object id, straight from the WordPress database
const sql = `SELECT post_id, meta_value FROM slc_db.wp_postmeta WHERE meta_key='_menu_item_object_id'`;
const objectIds = new Map(
  execFileSync('docker', ['exec', DB_CONTAINER, 'mariadb', '-uroot', '-proot', '-N', '-e', sql], { encoding: 'utf8' })
    .trim().split('\n').map((l) => l.split('\t').map(Number)),
);

function parseItem(li) {
  const classes = (attr(li, 'class') || '').trim().split(/\s+/);
  const id = Number(attr(li, 'id').replace('menu-item-', ''));
  const a = els(li).find((n) => n.tagName === 'a');
  const sub = els(li).find((n) => n.tagName === 'ul');
  const type = classes.find((c) => c.startsWith('menu-item-type-')).slice('menu-item-type-'.length);
  const object = classes.find((c) => c.startsWith('menu-item-object-')).slice('menu-item-object-'.length);
  const item = {
    id,
    label: text(a),
    href: localUrl(attr(a, 'href')),
    type,
    object,
    objectId: objectIds.get(id) ?? 0,
  };
  const custom = classes.slice(0, classes.indexOf('menu-item'));
  if (custom.length) item.cssClasses = custom;
  if (sub) item.children = els(sub).filter((n) => n.tagName === 'li').map(parseItem);
  return item;
}

const headers = {};
let social = null;
for (const [lang, p] of Object.entries(PAGES)) {
  const doc = parse(await (await fetch(LEGACY_ORIGIN + p)).text());
  const header = find(doc, (n) => n.tagName === 'header' && hasClass(n, 'mainHeader'));
  const logoLink = find(header, (n) => n.tagName === 'a' && hasClass(n, 'btLogoLink'));
  const img = (cls) => localUrl(attr(find(logoLink, (n) => n.tagName === 'img' && hasClass(n, cls)), 'src'))
    .replace(/^\/(?!wp-)/, '/'); // keep root-relative
  const ul = find(header, (n) => n.tagName === 'ul' && hasClass(n, 'menu'));
  headers[lang] = {
    lang,
    homeHref: localUrl(attr(logoLink, 'href')),
    logo: { light: img('logo-light'), dark: img('logo-dark') },
    menu: { htmlId: attr(ul, 'id'), items: els(ul).filter((n) => n.tagName === 'li').map(parseItem) },
  };
  const links = findAll(find(header, (n) => hasClass(n, 'topBarInMenuCell')), (n) => n.tagName === 'a' && hasClass(n, 'btIconWidget'))
    .map((a) => {
      const span = find(a, (n) => n.tagName === 'span' && hasClass(n, 'bt_bb_icon_holder'));
      const icoAttr = span.attrs.find((x) => x.name.startsWith('data-ico-'));
      return { href: attr(a, 'href'), iconSet: icoAttr.name.slice('data-ico-'.length), glyph: icoAttr.value };
    });
  if (social && JSON.stringify(social) !== JSON.stringify(links)) throw new Error(`social links differ for ${lang}`);
  social = links;
}

// Glyphs are private-use characters: write them as \u escapes so the file stays readable.
const json = (v) => JSON.stringify(v, null, 2).replace(/[-]/g, (c) => `\\u${c.charCodeAt(0).toString(16)}`);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `// Site header content: logo, main menu and social links per language.
// Extracted from WordPress by scripts/legacy/extract-header.mjs; edit by hand from now on.
import type { HeaderContent, Lang, SocialLink } from './types';

export const socialLinks: SocialLink[] = ${json(social)};

export const header: Record<Lang, HeaderContent> = ${json(headers)};
`);
console.log(`wrote ${path.relative(process.cwd(), OUT)}: ${Object.entries(headers).map(([l, h]) => `${l}=${h.menu.items.length} items`).join(', ')}; social=${social.length}`);
