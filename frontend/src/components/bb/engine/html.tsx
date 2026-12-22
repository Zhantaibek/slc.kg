/**
 * Building React elements the way the plugin builds HTML strings: tag + HTML attributes
 * (class, style as a CSS string, data-*), and raw HTML fragments from content.
 */
import { createElement, Fragment, type ReactNode } from 'react';
import { parseFragment } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

type P5Node = DefaultTreeAdapterMap['node'];

const ATTR_MAP: Record<string, string> = {
  class: 'className', for: 'htmlFor', srcset: 'srcSet', tabindex: 'tabIndex', colspan: 'colSpan', rowspan: 'rowSpan',
  fetchpriority: 'fetchPriority', crossorigin: 'crossOrigin', referrerpolicy: 'referrerPolicy', datetime: 'dateTime',
  frameborder: 'frameBorder', allowfullscreen: 'allowFullScreen', readonly: 'readOnly', maxlength: 'maxLength',
  inputmode: 'inputMode', autocomplete: 'autoComplete', enctype: 'encType', novalidate: 'noValidate',
};
const VOID = new Set(['area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'source', 'track', 'wbr']);
/** Never rendered from content: active or document-level elements. */
const DROP = new Set(['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'form', 'noscript', 'template']);

const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** CSS declarations -> React style object (same conversion as the importer, html-to-jsx.mjs). */
export function cssToObject(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  let depth = 0;
  let cur = '';
  const parts: string[] = [];
  for (const ch of css) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  parts.push(cur);
  for (const p of parts) {
    const i = p.indexOf(':');
    if (i < 0) continue;
    const prop = p.slice(0, i).trim();
    const val = p.slice(i + 1).trim();
    if (!prop) continue;
    let key: string;
    if (prop.startsWith('--')) key = prop;
    else if (prop.startsWith('-ms-')) key = 'ms' + camel(prop.slice(3));
    else if (prop.startsWith('-')) key = camel(prop.slice(1)).replace(/^./, (c) => c.toUpperCase());
    else key = camel(prop.toLowerCase());
    out[key] = val;
  }
  return out;
}

export type HtmlAttrs = Record<string, string | undefined | null | false>;

const DIV_CONTEXT = parseFragment('<div></div>').childNodes[0] as DefaultTreeAdapterMap['element'];

/** Links to the site itself become root-relative (the new site serves the same paths). */
// Only where a URL starts (whole value, or an entry of a srcset / style url()), not inside query strings
// such as a share link's "?u=https://slc.kg/…".
const SITE_ORIGIN = /(?<=^|[\s,(]|url\(['"]?)https?:\/\/(?:www\.)?(?:slc\.kg|test\.slc\.kg|localhost:8080)(?=\/)/g;

function toProps(attrs: HtmlAttrs): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  for (const [name, raw] of Object.entries(attrs)) {
    if (raw === undefined || raw === null || raw === false) continue;
    const value = raw.replace(SITE_ORIGIN, '');
    if (/^on/i.test(name)) continue;
    if (name === 'style') {
      const style = cssToObject(value);
      if (Object.keys(style).length) props.style = style;
      continue;
    }
    if ((name === 'href' || name === 'src') && /^\s*javascript:/i.test(value)) continue;
    props[ATTR_MAP[name] ?? name] = value;
  }
  return props;
}

/** An element with HTML attribute names and string values (undefined/false: attribute left out). */
export function h(tag: string, attrs: HtmlAttrs, ...children: ReactNode[]): ReactNode {
  return createElement(tag, toProps(attrs), ...(VOID.has(tag) ? [] : children));
}

/** Children list -> keyed fragment content. */
export function list(nodes: ReactNode[]): ReactNode {
  return nodes.length ? createElement(Fragment, null, ...nodes) : null;
}

/**
 * Raw HTML from content (headline text, text blocks, …) -> React elements. Scripts, styles,
 * frames, inline handlers and javascript: URLs are dropped (the old site has been compromised;
 * content is never injected as HTML).
 */
export function html(fragment: string): ReactNode {
  if (!fragment) return null;
  // Parsed as the browser does inside an element (the default <template> context ignores e.g. a stray </p>).
  const frag = parseFragment(DIV_CONTEXT, fragment, {}) as unknown as P5Node;
  return list(convertChildren(frag));
}

/** React rejects whitespace text inside these (it is not rendered there anyway). */
const NO_WS_CHILDREN = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup']);

function convertChildren(n: P5Node): ReactNode[] {
  let kids = 'childNodes' in n ? (n.childNodes as P5Node[]) : [];
  if ('tagName' in n && NO_WS_CHILDREN.has((n as DefaultTreeAdapterMap['element']).tagName)) {
    kids = kids.filter((k) => !(k.nodeName === '#text' && !(k as DefaultTreeAdapterMap['textNode']).value.trim()));
  }
  return kids.map(convert).filter((x) => x !== null);
}

function convert(n: P5Node): ReactNode {
  if (n.nodeName === '#text') return (n as DefaultTreeAdapterMap['textNode']).value;
  if (!('tagName' in n)) return null; // comments
  const el = n as DefaultTreeAdapterMap['element'];
  if (DROP.has(el.tagName)) return null;
  const attrs: HtmlAttrs = Object.fromEntries(el.attrs.map((a) => [a.name, a.value]));
  // Form fields stay uncontrolled: React takes their initial value as defaultValue / defaultChecked.
  if (el.tagName === 'input' || el.tagName === 'textarea') {
    if ('value' in attrs) {
      attrs.defaultValue = attrs.value;
      delete attrs.value;
    }
    if ('checked' in attrs) {
      attrs.defaultChecked = 'true';
      delete attrs.checked;
    }
  }
  if (el.tagName === 'textarea') {
    attrs.defaultValue = convertChildren(el).join('');
    return h('textarea', attrs);
  }
  return h(el.tagName, attrs, ...convertChildren(el));
}

/** PHP nl2br: "<br />" before every newline. */
export const nl2br = (s: string) => s.replace(/(\r\n|\n\r|\n|\r)/g, '<br />$1');

/** PHP html_entity_decode for the entities editors leave in shortcode attributes. */
export function decodeEntities(s: string): string {
  return s.includes('&') ? (parseFragment(`<b title="${s.replace(/"/g, '&quot;')}"></b>`).childNodes[0] as DefaultTreeAdapterMap['element']).attrs[0].value : s;
}
