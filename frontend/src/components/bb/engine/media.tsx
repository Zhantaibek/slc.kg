/**
 * WordPress attachment images: wp_get_attachment_image_src / wp_get_attachment_image (srcset, sizes,
 * loading optimisation) and the <picture> + WebP wrapper EWWW Image Optimizer adds to the page.
 * Data: src/content/media.json (scripts/legacy/export-bb-pages.mjs).
 */
import type { ReactNode } from 'react';
import mediaJson from '@/content/media.json';
import { h, type HtmlAttrs } from './html';
import type { BbNode, BbShortcode } from './shortcodes.mjs';

type Size = { file: string; width: number; height: number };
export type Attachment = {
  title: string;
  excerpt: string;
  alt: string;
  mime: string;
  file: string;
  width: number;
  height: number;
  sizes: Record<string, Size>;
  webp: string[];
};

const media = mediaJson as unknown as Record<string, Attachment>;
export const attachment = (id: string): Attachment | undefined => media[id];

const UPLOADS = '/wp-content/uploads/';
/** Theme $content_width: limits the "large" size (image_constrain_size_for_editor). */
const CONTENT_WIDTH = 1200;
const LARGE = { width: 1280, height: 0 }; // options large_size_w / large_size_h
const MAX_SRCSET_WIDTH = 2048;
/** wp_min_priority_img_pixels */
const MIN_PRIORITY_PIXELS = 50000;

const dirOf = (a: Attachment) => {
  const i = a.file.lastIndexOf('/');
  return i < 0 ? '' : a.file.slice(0, i + 1);
};
const url = (a: Attachment, file: string) => UPLOADS + dirOf(a) + file;

/** wp_constrain_dimensions */
export function constrain(w: number, h: number, maxW = 0, maxH = 0): [number, number] {
  if (!maxW && !maxH) return [w, h];
  let wr = 1;
  let hr = 1;
  let didW = false;
  let didH = false;
  if (maxW > 0 && w > 0 && w > maxW) {
    wr = maxW / w;
    didW = true;
  }
  if (maxH > 0 && h > 0 && h > maxH) {
    hr = maxH / h;
    didH = true;
  }
  const smaller = Math.min(wr, hr);
  const larger = Math.max(wr, hr);
  const ratio = Math.round(w * larger) > maxW || Math.round(h * larger) > maxH ? smaller : larger;
  let nw = Math.max(1, Math.round(w * ratio));
  let nh = Math.max(1, Math.round(h * ratio));
  if (didW && nw === maxW - 1) nw = maxW;
  if (didH && nh === maxH - 1) nh = maxH;
  return [nw, nh];
}

/** wp_get_attachment_image_src (image_downsize): [url, width, height]. */
export function imageSrc(a: Attachment, size: string): [string, number, number] {
  const s = size !== 'full' ? a.sizes[size] : undefined;
  const [file, w0, h0] = s ? [s.file, s.width, s.height] : [a.file.slice(dirOf(a).length), a.width, a.height];
  const [w, ht] = size === 'large' ? constrain(w0, h0, Math.min(CONTENT_WIDTH, LARGE.width), LARGE.height) : [w0, h0];
  return [url(a, file), w, ht];
}

/** wp_image_matches_ratio */
function matchesRatio(sw: number, sh: number, tw: number, th: number) {
  const [c, e] = sw > tw ? [constrain(sw, sh, tw), [tw, th]] : [constrain(tw, th, sw), [sw, sh]];
  return Math.abs(c[0] - e[0]) <= 1 && Math.abs(c[1] - e[1]) <= 1;
}

/** wp_calculate_image_srcset: the src first, then other sizes with the same ratio, by width. */
export function srcset(a: Attachment, src: string, w: number, h: number): string | undefined {
  const candidates: Size[] = [...Object.values(a.sizes), { file: a.file.slice(dirOf(a).length), width: a.width, height: a.height }];
  const sources = new Map<number, string>();
  let srcMatched = false;
  for (const c of candidates) {
    let isSrc = false;
    if (!srcMatched && src.endsWith('/' + c.file)) {
      srcMatched = true;
      isSrc = true;
    }
    if (c.width > MAX_SRCSET_WIDTH && !isSrc) continue;
    if (!matchesRatio(w, h, c.width, c.height)) continue;
    const entry = url(a, c.file);
    if (isSrc) {
      const rest = [...sources];
      sources.clear();
      sources.set(c.width, entry);
      for (const [k, v] of rest) if (k !== c.width) sources.set(k, v);
    } else sources.set(c.width, entry);
  }
  if (sources.size < 2) return undefined;
  return [...sources].map(([width, u]) => `${u} ${width}w`).join(', ');
}

/**
 * Per-page state of wp_get_loading_optimization_attributes: images after the first three are lazy-loaded
 * (wp_omit_loading_attr_threshold), the first large one that is not gets fetchpriority=high.
 */
export type ImagePriority = { count: number; highDone: boolean; seen?: Map<string, boolean> };
const EAGER_THRESHOLD = 3;

/**
 * Loading decision for one image. The same attachment at the same size again on the page is not
 * counted a second time and gets the first decision (observed on /en/products/).
 */
function decide(p: ImagePriority, key: string, pixels: number, eager: boolean): { lazy: boolean; high: boolean } {
  if (eager) return { lazy: false, high: false };
  p.seen ??= new Map();
  const before = p.seen.get(key);
  if (before !== undefined) return { lazy: before, high: false };
  p.count++;
  const lazy = p.count > EAGER_THRESHOLD;
  const high = !lazy && !p.highDone && pixels >= MIN_PRIORITY_PIXELS;
  if (high) p.highDone = true;
  p.seen.set(key, lazy);
  return { lazy, high };
}

/**
 * wp_get_attachment_image( $id, $size, false, $attr ) as the theme gets it on the page,
 * including the EWWW <picture> wrapper when a .webp copy exists.
 */
export function attachmentImage(id: string, size: string, attr: HtmlAttrs, priority: ImagePriority, eager = false): ReactNode {
  const a = attachment(id);
  if (!a) return null;
  const [src, w, ht] = imageSrc(a, size);
  const set = srcset(a, src, w, ht);
  const sizes = set ? `(max-width: ${w}px) 100vw, ${w}px` : undefined;
  // An explicit loading="eager" opts the image out of WordPress' loading optimisation entirely.
  const { lazy, high } = decide(priority, `${id}:${size}`, w * ht, eager);
  const attrs: HtmlAttrs = {
    fetchpriority: high ? 'high' : undefined,
    decoding: 'async',
    width: String(w),
    height: String(ht),
    src,
    class: `attachment-${size} size-${size}`,
    alt: a.alt,
    ...attr,
    srcset: set,
    sizes,
  };
  attrs.loading = eager ? 'eager' : lazy ? 'lazy' : undefined;
  const webp = (u: string) => (a.webp.includes(u.slice(u.lastIndexOf('/') + 1)) ? `${u}.webp` : null);
  if (!webp(src)) return h('img', attrs);
  const webpSet = set
    ? set
        .split(', ')
        .map((entry) => {
          const [u, wd] = entry.split(' ');
          const wu = webp(u);
          return wu ? `${wu} ${wd}` : null;
        })
        .filter(Boolean)
        .join(', ')
    : `${src}.webp`;
  return h('picture', {}, h('source', { srcset: webpSet, sizes, type: 'image/webp' }), h('img', { ...attrs, 'data-eio': 'p' }));
}

/**
 * Loading state after the given content, without rendering it: each published bt_bb_image with
 * lazy_load="yes" and an existing attachment counts (the others ask for eager loading and do not).
 * Lets one section of a page be rendered on its own with the state WordPress had at that point.
 */
export function imagesBefore(nodes: BbNode[], now: Date, isPublished: (n: BbShortcode, now: Date) => boolean): ImagePriority {
  const state: ImagePriority = { count: 0, highDone: false };
  const walk = (n: BbNode) => {
    if (typeof n === 'string' || !isPublished(n, now)) return;
    if (n.tag === 'bt_bb_image' && n.atts.lazy_load === 'yes' && /^\d+$/.test(n.atts.image ?? '')) {
      const a = attachment(n.atts.image);
      if (a) {
        const [, w, ht] = imageSrc(a, n.atts.size ?? '');
        decide(state, `${n.atts.image}:${n.atts.size ?? ''}`, w * ht, false);
      }
    }
    (n.children ?? []).forEach(walk);
  };
  nodes.forEach(walk);
  return state;
}

/**
 * A plain <img> of an attachment written directly into content (not via wp_get_attachment_image):
 * WordPress' content filter adds decoding="async"; EWWW adds the <picture> + WebP wrapper.
 */
export function contentImage(a: Attachment, file: string, attr: HtmlAttrs): ReactNode {
  const src = url(a, file);
  const attrs: HtmlAttrs = { decoding: 'async', ...attr, src };
  if (!a.webp.includes(file)) return h('img', attrs);
  return h('picture', {}, h('source', { srcset: `${src}.webp`, type: 'image/webp' }), h('img', { ...attrs, 'data-eio': 'p' }));
}

/** File name of an attachment's original. */
export const originalFile = (a: Attachment) => a.file.slice(dirOf(a).length);

/**
 * get_the_post_thumbnail( $post, $size, [ loading => lazy, decoding => async, class => … ] ): the
 * featured image with the given class (plus wp-post-image), srcset, and sizes with "auto" (lazy images).
 */
export function postThumbnail(id: number, size: string, className: string): ReactNode {
  const a = attachment(String(id));
  if (!a) return null;
  const [src, w, ht] = imageSrc(a, size);
  const set = srcset(a, src, w, ht);
  const sizes = set ? `auto, (max-width: ${w}px) 100vw, ${w}px` : undefined;
  const attrs: HtmlAttrs = {
    width: String(w),
    height: String(ht),
    src,
    class: `${className} wp-post-image`,
    alt: a.alt,
    loading: 'lazy',
    decoding: 'async',
    srcset: set,
    sizes,
  };
  const webp = (u: string) => (a.webp.includes(u.slice(u.lastIndexOf('/') + 1)) ? `${u}.webp` : null);
  if (!webp(src)) return h('img', attrs);
  const webpSet = set
    ? set
        .split(', ')
        .map((entry) => {
          const [u, wd] = entry.split(' ');
          const wu = webp(u);
          return wu ? `${wu} ${wd}` : null;
        })
        .filter(Boolean)
        .join(', ')
    : `${src}.webp`;
  return h('picture', {}, h('source', { srcset: webpSet, sizes, type: 'image/webp' }), h('img', { ...attrs, 'data-eio': 'p' }));
}
