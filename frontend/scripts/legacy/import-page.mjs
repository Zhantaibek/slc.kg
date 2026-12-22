// Import one page from the running legacy WordPress site into React components.
//
//   node scripts/legacy/import-page.mjs <path> <lang> <slug>
//   e.g. node scripts/legacy/import-page.mjs /ru/home/ ru home
//
// Output: src/legacy/generated/<lang>/<slug>/  (do not edit by hand; refactor into src/components)
// Side effect: copies the theme/plugin static assets the page uses into public/ (same paths).
import fs from 'node:fs';
import path from 'node:path';
import { parse, serializeOuter } from 'parse5';
import { createConverter } from './html-to-jsx.mjs';

const LEGACY_ORIGIN = process.env.LEGACY_ORIGIN || 'http://localhost:8080';
const WP_ROOT = path.resolve(process.env.WP_ROOT || path.join(import.meta.dirname, '..', '..', '..'));
const APP_ROOT = path.resolve(import.meta.dirname, '..', '..');
const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || 'https://slc.kg';

const [pagePath, lang, slug] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!pagePath || !lang || !slug) {
  console.error('usage: import-page.mjs <path> <lang> <slug>');
  process.exit(1);
}
const OUT = path.join(APP_ROOT, 'src', 'legacy', 'generated', lang, slug);

// ---------- url rewriting ----------
const origins = [LEGACY_ORIGIN, 'https://slc.kg', 'https://test.slc.kg'];
const escapedOrigins = origins.map((o) => o.replace(/\//g, '\\/'));
function rewriteUrl(s) {
  if (!s) return s;
  let out = s;
  for (const o of escapedOrigins) out = out.split(o + '\\/').join('\\/');
  for (const o of origins) out = out.split(o + '/').join('/');
  for (const o of escapedOrigins) out = out.split(o).join('');
  for (const o of origins) out = out.split(o).join('/');
  return out;
}

// ---------- asset copying ----------
const copied = new Set();
const missing = new Set();
function localPathOf(url) {
  if (!url || /^(data:|https?:|\/\/|#|mailto:|tel:)/i.test(url)) return null;
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  if (!/^\/(wp-content|wp-includes)\//.test(clean)) return null;
  if (/^\/wp-content\/uploads\//.test(clean) && !/\.(css|js)$/i.test(clean)) return null; // media is served by the media origin
  return clean;
}
function copyAsset(url) {
  const p = localPathOf(url);
  if (!p || copied.has(p)) return;
  const src = path.join(WP_ROOT, p);
  if (!fs.existsSync(src)) { missing.add(p); return; }
  if (!fs.statSync(src).isFile()) return; // base URLs like /wp-content/themes/avantage
  if (/\.php$/i.test(p)) return; // never publish server code
  copied.add(p);
  const dst = path.join(APP_ROOT, 'public', p);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  if (/\.css$/i.test(p)) {
    const css = fs.readFileSync(src, 'utf8');
    for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g)) {
      const ref = (m[1] || m[2]).trim();
      if (/^(data:|https?:|\/\/|#)/i.test(ref)) continue;
      const abs = ref.startsWith('/') ? ref : path.posix.join(path.posix.dirname(p), ref);
      copyAsset(abs);
    }
  }
}
function copyAssetsInText(text) {
  for (const m of text.matchAll(/\/wp-(?:content|includes)\/[^\s"'()<>\\,]+/g)) copyAsset(m[0]);
}

// ---------- helpers ----------
const attr = (n, name) => (n.attrs || []).find((a) => a.name === name)?.value;
const hasClass = (n, c) => (attr(n, 'class') || '').split(/\s+/).includes(c);
const elements = (n) => (n.childNodes || []).filter((c) => c.tagName);
const textOf = (n) => (n.nodeName === '#text' ? n.value : (n.childNodes || []).map(textOf).join(''));
const write = (rel, content) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
};
const GEN_HEADER = `// AUTO-GENERATED from ${pagePath} by scripts/legacy/import-page.mjs. Do not edit by hand:\n// re-run the importer, or move the markup into a hand-written component in src/components.\n`;

// ---------- fetch & parse ----------
const res = await fetch(LEGACY_ORIGIN + pagePath);
if (!res.ok) throw new Error(`GET ${pagePath} -> ${res.status}`);
const html = await res.text();
const doc = parse(html);
const htmlEl = elements(doc).find((n) => n.tagName === 'html');
const head = elements(htmlEl).find((n) => n.tagName === 'head');
const body = elements(htmlEl).find((n) => n.tagName === 'body');

const scripts = [];
const report = [];
const onScript = (s) => {
  if (s.type === 'application/ld+json') return; // handled as JSON-LD
  if (s.type === 'speculationrules') return; // WP prefetch hints, not needed
  if (s.code && s.code.includes('_wpemojiSettings')) return; // WP emoji polyfill
  if (s.src) copyAsset(s.src);
  if (s.code) copyAssetsInText(s.code);
  scripts.push(s);
};

// ---------- head ----------
const headItems = [];
const meta = { title: '', description: '', robots: '', canonical: '', alternates: {}, openGraph: {}, twitter: {} };
const jsonLd = [];
for (const n of elements(head)) {
  const t = n.tagName;
  if (t === 'title') meta.title = textOf(n);
  else if (t === 'meta') {
    const name = attr(n, 'name'), prop = attr(n, 'property'), content = rewriteUrl(attr(n, 'content') || '');
    if (name === 'description') meta.description = content;
    else if (name === 'robots') meta.robots = content;
    else if (prop?.startsWith('og:')) meta.openGraph[prop.slice(3)] = content.replace(/^\//, PUBLIC_SITE_URL + '/');
    else if (name?.startsWith('twitter:')) meta.twitter[name.slice(8)] = content;
  } else if (t === 'link') {
    const rel = attr(n, 'rel'), href = rewriteUrl(attr(n, 'href') || '');
    if (rel === 'stylesheet') {
      copyAsset(href);
      headItems.push({ kind: 'link', id: attr(n, 'id'), href, media: attr(n, 'media') });
    } else if (rel === 'canonical') meta.canonical = href;
    else if (rel === 'alternate' && attr(n, 'hreflang')) meta.alternates[attr(n, 'hreflang')] = href;
  } else if (t === 'style') {
    const css = rewriteUrl(textOf(n));
    copyAssetsInText(css);
    headItems.push({ kind: 'style', id: attr(n, 'id'), css });
  } else if (t === 'script') {
    if (attr(n, 'type') === 'application/ld+json') jsonLd.push(rewriteUrl(textOf(n)).split('"/').join(`"${PUBLIC_SITE_URL}/`));
    else onScript({ src: attr(n, 'src') ? rewriteUrl(attr(n, 'src')) : undefined, code: attr(n, 'src') ? undefined : rewriteUrl(textOf(n)), id: attr(n, 'id'), type: attr(n, 'type') });
  }
}

// ---------- body ----------
const pageWrap = elements(body).find((n) => attr(n, 'id') === 'top');
const regions = { VerticalHeaderTop: null, MainHeader: null, Content: null, SiteFooter: null };
for (const n of elements(pageWrap)) {
  if (hasClass(n, 'btVerticalHeaderTop')) regions.VerticalHeaderTop = n;
  else if (n.tagName === 'header') regions.MainHeader = n;
  else if (hasClass(n, 'btContentWrap')) regions.Content = n;
  else if (hasClass(n, 'btSiteFooter')) regions.SiteFooter = n;
  else report.push(`unexpected child of #top: <${n.tagName} class="${attr(n, 'class')}">`);
}

const tsx = (name, jsx) =>
  `${GEN_HEADER}// @ts-nocheck\n\nexport default function ${name}() {\n  return (\n    ${jsx}\n  );\n}\n`;

// Content: each builder section becomes its own component; the `replace` prop swaps one for a
// rewritten component: <Content replace={{ Section06: <ProjectsSection … /> }} />
const sectionFiles = [];
const contentConverter = createConverter({
  rewriteUrl, onScript, report, serialize: serializeOuter,
  replace: (node) => {
    if (node.tagName === 'section' && hasClass(node, 'bt_bb_section') && regions.Content && isInside(node, regions.Content)) {
      const name = `Section${String(sectionFiles.length + 1).padStart(2, '0')}`;
      const conv = createConverter({ rewriteUrl, onScript, report, serialize: serializeOuter });
      const jsx = conv.convert({ ...node }, '    ', {}).replace(/^/, '');
      copyAssetsInText(serializeOuter(node));
      sectionFiles.push({ name, jsx });
      return `{replace.${name} ?? <${name} />}`;
    }
    return undefined;
  },
});
function isInside(node, ancestor) {
  for (let p = node.parentNode; p; p = p.parentNode) if (p === ancestor) return true;
  return false;
}

const files = [];
for (const [name, node] of Object.entries(regions)) {
  if (!node) continue;
  copyAssetsInText(serializeOuter(node));
  const jsx = contentConverter.convert(node, '    ');
  if (name === 'Content') {
    const imports = sectionFiles.map((s) => `import ${s.name} from './sections/${s.name}';`).join('\n');
    write(`${name}.tsx`, `${GEN_HEADER}// @ts-nocheck\n${imports}\n\nexport default function ${name}({ replace = {} }) {\n  return (\n    ${jsx}\n  );\n}\n`);
  } else {
    write(`${name}.tsx`, tsx(name, jsx));
  }
  files.push(name);
}
for (const s of sectionFiles) write(`sections/${s.name}.tsx`, tsx(s.name, s.jsx));

// Everything in <body> after #top (language switcher, accessibility panel, inline styles) + scripts
const tail = elements(body).filter((n) => n !== pageWrap);
const tailConverter = createConverter({ rewriteUrl, onScript, report, serialize: serializeOuter });
const tailJsx = tail.map((n) => tailConverter.convert(n, '      ')).filter(Boolean);
tail.forEach((n) => copyAssetsInText(serializeOuter(n)));
write('BodyTail.tsx', tsx('BodyTail', `<>\n      ${tailJsx.join('\n      ')}\n    </>`));

// Head stylesheets / inline styles, in the original cascade order
const headJsx = headItems.map((h) =>
  h.kind === 'link'
    ? `<link rel="stylesheet"${h.id ? ` id=${JSON.stringify(h.id)}` : ''} href=${JSON.stringify(h.href)}${h.media ? ` media=${JSON.stringify(h.media)}` : ''} />`
    : `<style${h.id ? ` id=${JSON.stringify(h.id)}` : ''} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(h.css)} }} />`,
);
write('HeadAssets.tsx', tsx('HeadAssets', `<>\n      ${headJsx.join('\n      ')}\n    </>`));

const htmlAttrs = Object.fromEntries((htmlEl.attrs || []).map((a) => [a.name, a.value]));
const bodyClass = attr(body, 'class') || '';
write('page-data.ts', `${GEN_HEADER}
import type { LegacyScript } from '@/legacy/types';

export const htmlAttrs = ${JSON.stringify(htmlAttrs, null, 2)} as const;
export const bodyClass = ${JSON.stringify(bodyClass)};
export const pageWrapAttrs = ${JSON.stringify(Object.fromEntries((pageWrap.attrs || []).map((a) => [a.name === 'class' ? 'className' : a.name, a.value])))};
export const meta = ${JSON.stringify(meta, null, 2)};
export const jsonLd: string[] = ${JSON.stringify(jsonLd, null, 2)};
export const scripts: LegacyScript[] = ${JSON.stringify(scripts.map((s) => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined))), null, 2)};
`);

write('index.ts', `${GEN_HEADER}
export { default as HeadAssets } from './HeadAssets';
${files.map((f) => `export { default as ${f} } from './${f}';`).join('\n')}
export { default as BodyTail } from './BodyTail';
export * from './page-data';
`);

const uniqReport = [...new Set(report)];
console.log(`page ${pagePath} -> src/legacy/generated/${lang}/${slug}`);
console.log(`  regions: ${files.join(', ')}; sections: ${sectionFiles.length}; head items: ${headItems.length}; scripts: ${scripts.length}`);
console.log(`  assets copied: ${copied.size}; referenced but missing in WordPress too: ${missing.size}${process.argv.includes('--verbose') ? '' : ' (--verbose to list)'}`);
if (process.argv.includes('--verbose')) for (const m of missing) console.log(`    missing: ${m}`);
for (const r of uniqReport) console.log(`  note: ${r}`);
