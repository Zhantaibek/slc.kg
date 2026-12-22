/**
 * What every Bold Builder element shares (BT_BB_Element in bold-builder.php, theme Avantage):
 * common attributes, responsive classes, the data-bt-override-class map read by
 * content_elements.js, data-bb-version and the publish/expiry window.
 */
import type { ReactNode } from 'react';
import type { BbNode, BbShortcode } from './shortcodes.mjs';
import type { ImagePriority } from './media';
import type { Lang } from '@/content/types';

export const PREFIX = 'bt_bb_';

/** Renders child nodes (supplied by the renderer, so elements can nest). */
export type RenderContext = {
  children: (nodes: BbNode[] | undefined) => ReactNode;
  now: Date;
  /** Language of the page (elements that list posts show that language's). */
  lang: Lang;
  /** Sequence for generated ids, per page render. */
  uid: () => number;
  /** Which image gets fetchpriority=high (one per page). */
  priority: ImagePriority;
};

export type ElementRenderer = (node: BbShortcode, ctx: RenderContext) => ReactNode;

/** shortcode_atts: defaults, overridden by the attributes present. Plus the common ones (atts_callback). */
export function atts<T extends Record<string, string>>(node: BbShortcode, defaults: T) {
  const common = { responsive: '', animation: '', el_id: '', el_class: '', el_style: '', bb_version: '' };
  const out: Record<string, string> = { ...common, ...defaults };
  for (const k of Object.keys(out)) if (k in node.atts) out[k] = node.atts[k];
  return out as typeof common & T;
}

type Override = Record<string, Record<string, string>>;

/** Class list + the breakpoint overrides content_elements.js applies (data-bt-override-class). */
export class Classes {
  list: string[];
  overrides: Override | null;

  /** initOverrides: false for elements whose PHP never initialises the map (it then encodes as "null"). */
  constructor(first: string[], initOverrides = true) {
    this.list = [...first];
    this.overrides = initOverrides ? {} : null;
  }

  add(...c: (string | false | undefined | null)[]) {
    for (const x of c) if (x) this.list.push(x);
    return this;
  }

  /** responsive_override_class: classes for each breakpoint value ("a,;,b,;,…" or "a%$%b…"). */
  responsive(param: string, value: string, opts: { ignore?: string; suffix?: string } = {}) {
    if (value === '') return this;
    const v = value.includes('%$%') ? value.split('%$%') : value.split(',;,');
    const s = opts.suffix ?? '_';
    if (opts.ignore !== v[0]) this.list.push(`${PREFIX}${param}${s}${v[0]}`);
    const sizes = v.length === 5 ? [['xl', 'lg'], ['md'], ['sm'], ['xs']] : v.length === 6 ? [['xl'], ['lg'], ['md'], ['sm'], ['xs']] : v.length === 7 ? [['xxl'], ['xl'], ['lg'], ['md'], ['sm'], ['xs']] : [];
    sizes.forEach((names, i) => {
      const x = v[i + 1];
      if (x !== '') for (const n of names) this.list.push(`${PREFIX}${param}_${n}${s}${x}`);
    });
    return this;
  }

  /** responsive_data_override_class: main class now, per-breakpoint values in the override map. */
  dataOverride(param: string, value: string, suffix = '_') {
    if (value === '') return this;
    const v = value.includes('%$%') ? value.split('%$%') : value.split(',;,');
    const main = `${PREFIX}${param}${suffix}${v[0]}`;
    let animate = false;
    if (param === 'animation') {
      if (v.join('') !== 'no_animation') animate = true;
      if (v[0] !== 'no_animation' && v.slice(1).join('') === '') this.list.push(main, 'animate');
    } else {
      this.list.push(main);
    }
    const a = (x: string) => x + (animate ? ' animate' : '');
    const names = v.length === 5 ? ['lg', 'md', 'sm', 'xs'] : v.length === 6 ? ['xl', 'lg', 'md', 'sm', 'xs'] : v.length === 7 ? ['xxl', 'xl', 'lg', 'md', 'sm', 'xs'] : null;
    if (names) {
      const key = `${PREFIX}${param}${suffix}`;
      const entry: Record<string, string> = { current_class: a(main), def: a(v[0]) };
      if (v.length === 5) entry.xl = a(v[0]);
      names.forEach((n, i) => {
        if (v[i + 1] !== '') entry[n] = a(v[i + 1]);
      });
      this.overrides ??= {};
      this.overrides[key] = entry;
    }
    return this;
  }

  /** The animation param every element gets (extra_responsive_data_override_param), if present. */
  animation(node: BbShortcode) {
    if ('animation' in node.atts) this.dataOverride('animation', node.atts.animation);
    return this;
  }

  /** responsive_hide_callback (first bt_bb_<el>_class filter): "hidden_xs hidden_ms …". */
  hidden(responsive: string) {
    if (responsive !== '') this.list.push(...responsive.split(' ').map((r) => PREFIX + r));
    return this;
  }

  toString() {
    return this.list.join(' ');
  }

  /** json_encode( $map, JSON_FORCE_OBJECT ), as PHP prints it (slashes escaped). */
  overrideAttr() {
    if (this.overrides === null) return 'null';
    return JSON.stringify(this.overrides).replace(/\//g, '\\/');
  }
}

/** bt_bb_publish_hide_callback: elements outside their publish/expiry window render nothing. */
export function published(node: BbShortcode, now: Date) {
  const day = 24 * 60 * 60 * 1000;
  // PHP compares "Y-m-d H:m" strings (sic: month in place of minutes); emulate the format.
  const fmt = (d: Date) => {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMonth() + 1)}`;
  };
  const t = fmt(now);
  const from = node.atts.publish_datetime ? node.atts.publish_datetime.replace('T', ' ') : fmt(new Date(now.getTime() - day));
  const to = node.atts.expiry_datetime ? node.atts.expiry_datetime.replace('T', ' ') : fmt(new Date(now.getTime() + day));
  return t >= from && t <= to;
}

/** data-bb-version (bt_bb_version filter): added to the root tag when the shortcode carries bb_version. */
export const version = (node: BbShortcode) => ('bb_version' in node.atts ? { 'data-bb-version': node.atts.bb_version } : {});

/** Colour schemes (theme Avantage + plugin settings), 1-based as in class names: [primary, secondary]. */
const SCHEMES: [string, string, string][] = [
  ['dark-skin', '#ffffff', '#191919'],
  ['light-skin', '#191919', '#ffffff'],
  ['accent-light-skin', '#ca9e67', '#191919'],
  ['accent-dark-skin', '#ca9e67', '#ffffff'],
  ['light-accent-skin', '#191919', '#ca9e67'],
  ['dark-accent-skin', '#ffffff', '#ca9e67'],
  ['alternate-light-skin', '#022068', '#191919'],
  ['alternate-dark-skin', '#022068', '#ffffff'],
  ['light-alternate-skin', '#191919', '#022068'],
  ['dark-alternate-skin', '#ffffff', '#022068'],
  ['dark-alternate-skin-1', '#ffffff', '#022068'],
  ['gray-background', '#181818', '#efefef'],
  ['Black/White', '#000', '#fff'],
  ['White/Black', '#fff', '#000'],
];

/** bt_bb_get_color_scheme_id + colors: id and [primary, secondary] for a color_scheme attribute. */
export function colorScheme(value: string): { id: string; colors?: [string, string] } | null {
  if (value === '') return null;
  let id: number;
  if (/^\d+$/.test(value)) id = Number(value);
  else {
    const i = SCHEMES.findIndex((s) => s[0] === value);
    id = i >= 0 ? i + 1 : 1;
  }
  const s = SCHEMES[id - 1];
  return { id: String(id), colors: s ? [s[1], s[2]] : undefined };
}

/** bt_bb_hex2rgb */
export function hex2rgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
