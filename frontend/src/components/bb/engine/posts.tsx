/**
 * Elements that list posts. WordPress filled them in by AJAX or queries; here they are rendered from
 * the exported data (src/content/projects.ts) by the same components as the home page blocks.
 */
import { createElement } from 'react';
import { atts, Classes, type ElementRenderer } from './element';
import { UnsupportedError } from './errors';
import { PortfolioTiles } from '@/components/bb/PortfolioTiles';
import { projectCategories, projects } from '@/content/projects';
import type { Lang } from '@/content/types';

/** The theme's esc_html__( 'All', 'avantage' ): translated only into Russian. */
const ALL: Record<Lang, string> = { ru: 'Все', ky: 'All', en: 'All' };

/** Theme element bt_bb_masonry_portfolio_tiles (only the settings used on the site). */
export const portfolioTiles: ElementRenderer = (node, ctx) => {
  const a = atts(node, {
    look: '', number: '', columns: '', format: '', gap: '', category: '', category_filter: '', show_excerpt: '', show_title: '',
  });
  if (a.format !== '' || a.category !== '') throw new UnsupportedError('bt_bb_masonry_portfolio_tiles format/category');
  if (a.show_title !== 'show_title' || a.show_excerpt !== 'show_excerpt') throw new UnsupportedError('bt_bb_masonry_portfolio_tiles without title/excerpt');
  if (a.el_id !== '' || a.el_style !== '') throw new UnsupportedError('bt_bb_masonry_portfolio_tiles el_id/el_style');
  const n = Number(a.number);
  const number = a.number === '' || n > 1000 ? 1000 : n < 1 ? 1 : n;
  const extra = new Classes(a.el_class !== '' ? [a.el_class] : [], false).hidden(a.responsive).toString();
  return createElement(PortfolioTiles, {
    projects: projects[ctx.lang].slice(0, number),
    columns: a.columns,
    gap: a.gap,
    look: a.look,
    version: node.atts.bb_version,
    className: extra || undefined,
    filter: a.category_filter === 'yes' ? { allLabel: ALL[ctx.lang], categories: projectCategories[ctx.lang] } : undefined,
  });
};
