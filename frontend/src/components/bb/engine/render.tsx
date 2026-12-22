/**
 * Renders Bold Builder content (a parsed shortcode tree, see shortcodes.mjs) as the plugin and the
 * Avantage theme render it in WordPress, so the theme's CSS and JS work unchanged.
 *
 * Elements are added one by one, each checked against the markup WordPress produced
 * (render.test.tsx). Anything not implemented throws UnsupportedError.
 */
import type { ReactNode } from 'react';
import type { BbNode } from './shortcodes.mjs';
import type { Lang } from '@/content/types';
import type { ElementRenderer, RenderContext } from './element';
import { published } from './element';
import { html, list } from './html';
import type { ImagePriority } from './media';
import { UnsupportedError } from './errors';
import { column, columnInner, row, rowInner, section } from './layout';
import { contentSlider, contentSliderItem, floatingImage } from './slider';
import { portfolioTiles } from './posts';
import { shortcodeBlock } from './plugins';
import { accordion, accordionItem, button, floatingElement, headline, image, rawContent, counter, separator, service, text } from './content';

const ELEMENTS: Record<string, ElementRenderer> = {
  bt_bb_section: section,
  bt_bb_row: row,
  bt_bb_column: column,
  bt_bb_row_inner: rowInner,
  bt_bb_column_inner: columnInner,
  bt_bb_headline: headline,
  bt_bb_separator: separator,
  bt_bb_floating_element: floatingElement,
  bt_bb_image: image,
  bt_bb_button: button,
  bt_bb_text: text,
  bt_bb_service: service,
  bt_bb_accordion: accordion,
  bt_bb_accordion_item: accordionItem,
  bt_bb_raw_content: rawContent,
  bt_bb_counter: counter,
  bt_bb_content_slider: contentSlider,
  bt_bb_content_slider_item: contentSliderItem,
  bt_bb_floating_image: floatingImage,
  bt_bb_masonry_portfolio_tiles: portfolioTiles,
  bt_bb_shortcode: shortcodeBlock,
};

/** Tags the engine can render (for tooling and tests). */
export const supportedTags = () => Object.keys(ELEMENTS);

export type RenderOptions = {
  lang: Lang;
  now?: Date;
  /** Shared by all parts of one page rendered separately (only one image gets high priority). */
  priority?: ImagePriority;
};

export function renderNodes(nodes: BbNode[], { lang, now = new Date(), priority = { count: 0, highDone: false } }: RenderOptions): ReactNode {
  let n = 0;
  const ctx: RenderContext = {
    lang,
    now,
    uid: () => ++n,
    priority,
    children: (kids) => list((kids ?? []).map(one)),
  };
  function one(node: BbNode): ReactNode {
    if (typeof node === 'string') return html(node);
    const render = ELEMENTS[node.tag];
    if (!render) throw new UnsupportedError(node.tag);
    if (!published(node, ctx.now)) return null;
    return render(node, ctx);
  }
  return ctx.children(nodes);
}

/** Bold Builder content as a component. */
export function BbContent({ nodes, ...options }: { nodes: BbNode[] } & RenderOptions) {
  return renderNodes(nodes, options);
}
