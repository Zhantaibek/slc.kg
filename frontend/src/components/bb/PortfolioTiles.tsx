'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Project, ProjectCategory } from '@/content/types';
import { legacyJQuery, onLegacyReady } from '@/legacy/ready';

/**
 * Bold Builder "masonry portfolio tiles" (theme element bt_bb_masonry_portfolio_tiles), 3 columns.
 *
 * In WordPress the tiles are fetched by AJAX after page load (bt_bb_portfolio_tiles.js) using a
 * nonce baked into the page, which goes stale in imported markup, so the grid stayed empty.
 * Here they are rendered on the server from data, in the exact DOM the AJAX response produced,
 * and only the layout step of that script is kept. The script itself must not be loaded
 * (it would delete these tiles and refetch them): see homeReplacements in src/legacy/home.tsx.
 *
 * As in WordPress, the grid is hidden behind the loader until the layout is done.
 */
type Props = {
  projects: Project[];
  /** Element parameters (the home block: 3 columns, small gap, circle look). */
  columns?: string;
  gap?: string;
  look?: string;
  /** data-bb-version, when the shortcode carries one. */
  version?: string;
  className?: string;
  /** Category filter above the grid (projects page). */
  filter?: { allLabel: string; categories: ProjectCategory[] };
};

export function PortfolioTiles({ projects, columns = '3', gap = 'small', look = 'circle', version = '5.4.2', className, filter }: Props) {
  const content = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  /** Selected category slug ("" = all). WordPress refetched by AJAX; here the list is filtered. */
  const [active, setActive] = useState('');
  const shown = active === '' ? projects : projects.filter((p) => p.categories.includes(active));
  const classes = ['bt_bb_masonry_portfolio_tiles', 'bt_bb_grid_container', className, columns && `bt_bb_columns_${columns}`, gap && `bt_bb_gap_${gap}`, look && `bt_bb_look_${look}`]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    const root = content.current;
    if (!root) return;
    let cleanup = () => {};
    const cancel = onLegacyReady(() => {
      const $ = legacyJQuery();
      if (!$) return;
      // The script's bt_bb_portfolio_tiles_resize(), for this grid.
      const resize = () => {
        $(root)
          .find('.bt_bb_grid_item .bt_bb_grid_item_inner')
          .each(function () {
            $(this).css('height', '');
            $(this).css('height', Math.ceil($(this).width() * Number($(this).data('hw'))));
          });
        // The script also sizes the <img> from its data-hw, which it lacks (NaN, ignored by
        // jQuery), and rounds the grid width from a data-columns that sits on the parent (NaN
        // too). What remains of both:
        $(root).find('.bt_bb_grid_item .bt_bb_grid_item_inner .bt_bb_grid_item_inner_image').css('height', '');
        root.style.width = 'initial';
      };
      resize();
      $(root).masonry({ columnWidth: '.bt_bb_grid_sizer', itemSelector: '.bt_bb_grid_item', gutter: 0, percentPosition: true });
      $(window).on('resize', resize);
      setReady(true);
      cleanup = () => {
        $(window).off('resize', resize);
        $(root).masonry('destroy');
      };
    });
    return () => {
      cancel();
      cleanup();
    };
  }, []);

  // After a filter change: let masonry pick up the new set of tiles.
  useEffect(() => {
    const $ = legacyJQuery();
    const root = content.current;
    if (!ready || !$ || !root) return;
    $(root).masonry('reloadItems');
    $(root).masonry('layout');
  }, [active, ready]);

  return (
    <div data-bb-version={version} className={classes} data-columns={columns} style={ready ? ({ height: 'auto' } as CSSProperties) : undefined}>
      {filter && (
        <div className="bt_bb_post_grid_filter">
          {[{ slug: filter.categories.map((c) => c.slug).join(','), name: filter.allLabel, all: true }, ...filter.categories.map((c) => ({ ...c, all: false }))].map((c) => (
            <span
              key={c.all ? '*' : c.slug}
              className={`bt_bb_masonry_portfolio_tiles_filter_item bt_bb_post_grid_filter_item${(c.all ? active === '' : active === c.slug) ? ' active' : ''}`}
              data-category-portfolio={c.slug}
              data-format-portfolio=""
              data-post-type="portfolio"
              onClick={() => setActive(c.all ? '' : c.slug)}
            >
              {c.name}
            </span>
          ))}
        </div>
      )}
      <div
        ref={content}
        // "masonry" is added by the jQuery masonry plugin; kept here so React's update doesn't drop it.
        className={`bt_bb_masonry_portfolio_tiles_content bt_bb_masonry_post_grid_content${ready ? ' masonry' : ' bt_bb_grid_hide'}`}
      >
        <div className="bt_bb_grid_sizer"></div>
        {/* Wrapper elements exactly as in the AJAX response. */}
        <div>
          <div className="bt_bb_masonry_post_image_content">
            <div className="bt_bb_grid_sizer"></div>
            {shown.map((p) => (
              <Tile key={p.href} project={p} />
            ))}
          </div>
        </div>
      </div>
      <div className="bt_bb_post_grid_loader" style={ready ? { display: 'none' } : undefined}>
        <span className="box1"></span>
        <span className="box2"></span>
        <span className="box3"></span>
        <span className="box4"></span>
        <span className="box5"></span>
      </div>
    </div>
  );
}

function Tile({ project: p }: { project: Project }) {
  const hw = String(p.hw);
  return (
    <div className="bt_bb_grid_item bt_bb_tile_format11" data-hw={hw} data-src={p.image} data-src-full={p.imageFull} data-title={p.title}>
      <div className="bt_bb_grid_item_inner" data-hw={hw}>
        <div className="bt_bb_grid_item_post_thumbnail">
          <a href={p.href} title={p.title}>
            {/* Plain <img>: the theme CSS sizes it; next/image would change the markup. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="bt_bb_grid_item_inner_image" src={p.image} alt={p.title} />
          </a>
        </div>
      </div>
      <h4 className="bt_bb_project_title">
        <a href={p.href}>{p.title}</a>
      </h4>
      <p className="bt_bb_project_excerpt">{p.excerpt}</p>
    </div>
  );
}
