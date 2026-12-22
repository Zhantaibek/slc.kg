import type { NewsItem } from '@/content/types';

/**
 * Bold Builder "latest posts" element, 3 columns, image + title.
 * Images use the plugin's lazy loading: a blank placeholder, swapped for data-image_src by its
 * script (content_elements.js) when scrolled into view.
 */
export function LatestPosts({ posts }: { posts: NewsItem[] }) {
  return (
    <div
      data-bb-version="5.4.2"
      className="bt_bb_latest_posts bt_bb_columns_3 bt_bb_gap_small bt_bb_look_highlighted bt_bb_date_design_triangle bt_bb_show_dash_true bt_bb_image_shape_square"
    >
      {posts.map((p) => (
        <div key={p.href} className="bt_bb_latest_posts_item">
          <div className="bt_bb_latest_posts_item_image">
            <a href={p.href} target="_self">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                decoding="async"
                src="/wp-content/plugins/bold-page-builder/img/blank.gif"
                alt={p.title}
                title={p.title}
                className="btLazyLoadImage"
                data-image_src={p.image}
              />
            </a>
          </div>
          <div className="bt_bb_latest_posts_item_content">
            <h5 className="bt_bb_latest_posts_item_title">
              <a href={p.href} target="_self">
                {p.title}
              </a>
            </h5>
          </div>
        </div>
      ))}
    </div>
  );
}
