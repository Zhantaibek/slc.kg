import type { ReactNode } from 'react';
import { html } from '@/components/bb/engine/html';

/**
 * The theme's content area around the Bold Builder sections, with WordPress' whitespace kept
 * (the same markup as every imported page's Content.tsx).
 *
 * `prefix`: what WordPress put before the content holder — on most inner pages the theme's page
 * headline (background image, breadcrumbs, <h1>). Rendered through html() (no scripts or handlers).
 */
export function PageContent({ children, prefix }: { children: ReactNode; prefix?: string | null }) {
  return (
    <div className="btContentWrap btClear">
      {prefix ? html(prefix) : '\n\t\t\t\t'}
      <div className="btContentHolder">
        {'\n\t\t\t\n\t\t\t'}
        <div className="btContent">
          {'\n\t\t\t'}
          <div className="bt_bb_wrapper" data-templates-time="">
            {children}
          </div>
          <span id="bt_bb_fe_preview_toggler" className="bt_bb_fe_preview_toggler" title="Edit/Preview"></span>
          {'\t\t'}
        </div>
        {'\n \n\t'}
      </div>
      {'\n'}
    </div>
  );
}
