import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseFragment, serialize } from 'parse5';
import type { DefaultTreeAdapterMap, Token } from 'parse5';

type Node = DefaultTreeAdapterMap['node'];
type Attr = Token.Attribute;

const TABLE_PARTS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup']);

export type NormalizeOptions = {
  /** Rewrites an element's attributes before comparison (return the new list). */
  attrs?: (attrs: Attr[]) => Attr[];
  /** Removes an element (and its subtree) from the comparison. */
  dropElement?: (attrs: Attr[]) => boolean;
};

/**
 * Renders a React element to HTML and normalises it for comparison:
 * parsed the way a browser would, attributes sorted by name (attribute order has no effect
 * on rendering). Text, whitespace and element order are kept exactly.
 */
export function normalizedHtml(el: ReactElement, opts: NormalizeOptions = {}): string {
  return normalizeHtml(renderToStaticMarkup(el), opts);
}

/** normalizedHtml for an HTML string. */
export function normalizeHtml(html: string, opts: NormalizeOptions = {}): string {
  const frag = parseFragment(html);
  const walk = (n: Node) => {
    if ('attrs' in n && n.attrs) {
      if (opts.attrs) n.attrs = opts.attrs(n.attrs);
      n.attrs.sort((a, b) => a.name.localeCompare(b.name));
    }
    if ('childNodes' in n) {
      if (opts.dropElement) n.childNodes = n.childNodes.filter((c) => !('attrs' in c && c.attrs && opts.dropElement!(c.attrs)));
      // Whitespace directly inside table elements is never rendered (and React cannot render it).
      if ('tagName' in n && TABLE_PARTS.has(n.tagName)) {
        n.childNodes = n.childNodes.filter((c) => !(c.nodeName === '#text' && !(c as DefaultTreeAdapterMap['textNode']).value.trim()));
      }
      n.childNodes.forEach((c) => walk(c as Node));
    }
  };
  walk(frag as unknown as Node);
  return serialize(frag);
}

/**
 * Normalisation for Bold Builder markup: ignores what the plugin emits only for its editor
 * and what has no effect on the page (see src/components/bb/BoldBuilder.tsx for why each is safe):
 * - data-bt-override-class, data-templates-time, the editor toggler element;
 * - data-bb-version, except on elements with bt_bb_hidden_lg (CSS depends on it there);
 * - random section ids (bt_bb_section<uniqid>);
 * - class order, duplicate class names and extra spaces.
 */
export const boldBuilderNormalization: NormalizeOptions = {
  dropElement: (attrs) =>
    attrs.some((a) => a.name === 'id' && a.value === 'bt_bb_fe_preview_toggler') ||
    // React's server renderer emits <link rel="preload" as="image"> for images; in a page they go to <head>.
    (attrs.some((a) => a.name === 'rel' && a.value === 'preload') && attrs.some((a) => a.name === 'as' && a.value === 'image')),
  attrs: (attrs) => {
    const classes = attrs.find((a) => a.name === 'class')?.value.split(/\s+/).filter(Boolean) ?? [];
    return attrs
      .filter((a) => a.name !== 'data-bt-override-class' && a.name !== 'data-templates-time')
      .filter((a) => a.name !== 'data-bb-version' || classes.includes('bt_bb_hidden_lg'))
      .map((a) => {
        if (a.name === 'class') return { ...a, value: [...new Set(classes)].sort().join(' ') };
        if (a.name === 'id' && a.value.startsWith('bt_bb_section')) return { ...a, value: 'bt_bb_section' };
        if (a.name === 'data-bb-version') return { ...a, value: '*' };
        if (a.name === 'style') return { ...a, value: canonicalStyle(a.value) };
        return a;
      })
      .filter((a) => a.name !== 'style' || a.value !== '');
  },
};

/**
 * A style attribute the way React writes it from a style object: declarations trimmed, empty ones
 * dropped, a repeated property keeps its first position and its last value.
 */
export function canonicalStyle(css: string): string {
  const decls = new Map<string, string>();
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
    if (!prop) continue;
    decls.set(prop.startsWith('--') ? prop : prop.toLowerCase(), p.slice(i + 1).trim());
  }
  return [...decls].map(([k, v]) => `${k}:${v}`).join(';');
}
