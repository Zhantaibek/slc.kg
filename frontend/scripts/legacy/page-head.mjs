// What a WordPress page carries besides its content: Yoast SEO tags, JSON-LD, <html>/<body>
// attributes and the language switcher links. Same extraction as import-page.mjs.
import { parse } from 'parse5';

const PUBLIC_SITE_URL = process.env.PUBLIC_SITE_URL || 'https://slc.kg';
const ORIGINS = ['http://localhost:8080', 'https://slc.kg', 'https://test.slc.kg'];

export function rewriteUrl(s) {
  if (!s) return s;
  let out = s;
  for (const o of ORIGINS.map((x) => x.replace(/\//g, '\\/'))) out = out.split(o + '\\/').join('\\/').split(o).join('');
  for (const o of ORIGINS) out = out.split(o + '/').join('/').split(o).join('/');
  return out;
}

const attr = (n, name) => (n.attrs || []).find((a) => a.name === name)?.value;
const elements = (n) => (n.childNodes || []).filter((c) => c.tagName);
const textOf = (n) => (n.nodeName === '#text' ? n.value : (n.childNodes || []).map(textOf).join(''));
function find(n, pred) {
  if (pred(n)) return n;
  for (const c of n.childNodes || []) {
    const r = find(c, pred);
    if (r) return r;
  }
  return null;
}

export function pageHead(html) {
  const doc = parse(html);
  const htmlEl = elements(doc).find((n) => n.tagName === 'html');
  const head = elements(htmlEl).find((n) => n.tagName === 'head');
  const body = elements(htmlEl).find((n) => n.tagName === 'body');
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
      if (rel === 'canonical') meta.canonical = href;
      else if (rel === 'alternate' && attr(n, 'hreflang')) meta.alternates[attr(n, 'hreflang')] = href;
    } else if (t === 'script' && attr(n, 'type') === 'application/ld+json') {
      jsonLd.push(rewriteUrl(textOf(n)).split('"/').join(`"${PUBLIC_SITE_URL}/`));
    }
  }
  const pageWrap = elements(body).find((n) => attr(n, 'id') === 'top');
  const switcher = find(body, (n) => n.tagName === 'nav' && (attr(n, 'class') || '').includes('ruslan-lang-switcher'));
  const langLinks = switcher
    ? elements(switcher)
        .filter((n) => n.tagName === 'a')
        .map((a) => ({ hreflang: attr(a, 'hreflang'), href: rewriteUrl(attr(a, 'href')), current: attr(a, 'aria-current') === 'true' }))
    : [];
  // The theme's page headline (title, breadcrumbs, background) sits between the content wrapper and
  // the content holder; pages without one have only whitespace there.
  const wrapStart = html.indexOf('<div class="btContentWrap btClear">');
  const holderStart = html.indexOf('<div class="btContentHolder">', wrapStart);
  const contentPrefix = wrapStart >= 0 && holderStart > wrapStart ? rewriteUrl(html.slice(wrapStart + '<div class="btContentWrap btClear">'.length, holderStart)) : null;
  return {
    contentPrefix,
    meta,
    jsonLd,
    htmlAttrs: Object.fromEntries((htmlEl.attrs || []).map((a) => [a.name, a.value])),
    bodyClass: attr(body, 'class') || '',
    pageWrapAttrs: Object.fromEntries((pageWrap?.attrs || []).map((a) => [a.name === 'class' ? 'className' : a.name, a.value])),
    langLinks,
  };
}
