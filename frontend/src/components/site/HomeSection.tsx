import type { CSSProperties, ReactNode } from 'react';
import type { HomeSectionHeading } from '@/content/types';
import { Separator } from '@/components/bb/BoldBuilder';

/**
 * Layout shared by the home page content blocks (projects, news, …), as built in Bold Builder:
 * a large headline with a drifting white circle beside it, the block's content, then a "More" button.
 */
export function HomeSection({
  id,
  heading,
  contentAlign,
  children,
}: {
  /** Stable section id (WordPress generates a random one per request). */
  id: string;
  heading: HomeSectionHeading;
  contentAlign: 'left' | 'center';
  children: ReactNode;
}) {
  const { title, more } = heading;
  return (
    <section
      data-bb-version="5.4.2"
      id={`bt_bb_section_${id}`}
      className={`bt_bb_section bt_bb_layout_boxed_1200 bt_bb_vertical_align_top bt_bb_top_spacing_${heading.top} bt_bb_bottom_spacing_normal`}
    >
      <div className="bt_bb_port">
        <div className="bt_bb_cell">
          <div className="bt_bb_cell_inner">
            <div className="bt_bb_row ">
              <div className="bt_bb_row_holder">
                <div
                  className="bt_bb_column col-xxl-6 col-xl-6 bt_bb_vertical_align_top bt_bb_align_left bt_bb_padding_normal bt_bb_animation_fade_in move_up animate"
                  style={{ '--column-width': '6' } as CSSProperties}
                  data-width="6"
                >
                  <div className="bt_bb_column_content">
                    <div className="bt_bb_column_content_inner">
                      <header data-bb-version="5.4.2" className="bt_bb_headline bt_bb_font_weight_900 bt_bb_dash_none bt_bb_size_large bt_bb_align_inherit">
                        <h2 className="bt_bb_headline_tag">
                          <span className="bt_bb_headline_content">
                            <span>
                              <b>{title.bold}</b>{' '}
                              <u>{title.underline.map((line, i) => (i === 0 ? line : [<br key={i} />, `\n${line}`]))}</u>
                            </span>
                          </span>
                        </h2>
                      </header>
                      <Separator top="40" bottom="none" />
                    </div>
                  </div>
                </div>
                <div
                  className="bt_bb_column col-xxl-6 col-xl-6 bt_bb_vertical_align_top bt_bb_align_left bt_bb_padding_normal"
                  style={{ '--column-width': '6' } as CSSProperties}
                  data-width="6"
                >
                  <div className="bt_bb_column_content">
                    <div className="bt_bb_column_content_inner">
                      <FloatingCircle />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bt_bb_row ">
              <div className="bt_bb_row_holder">
                <div
                  data-bb-version="5.4.2"
                  className={`bt_bb_column col-xxl-12 col-xl-12 bt_bb_vertical_align_top bt_bb_align_${contentAlign} bt_bb_padding_normal`}
                  style={{ '--column-width': '12' } as CSSProperties}
                  data-width="12"
                >
                  <div className="bt_bb_column_content">
                    <div className="bt_bb_column_content_inner">
                      {children}
                      <MoreButton {...more} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Centered navy "More" button, in an inner row of its own. */
function MoreButton({ label, href }: { label: string; href: string }) {
  return (
    <div data-bb-version="4.9.1" className=" bt_bb_row_inner">
      <div className="bt_bb_row_inner_holder">
        <div
          data-bb-version="5.4.2"
          className="bt_bb_column_inner col-xxl-12 col-xl-12 col-xs-12 col-sm-12 col-md-12 col-lg-12 bt_bb_vertical_align_top bt_bb_align_center bt_bb_padding_normal"
          data-width="12"
        >
          <div className="bt_bb_column_inner_content">
            <div className="bt_bb_column_inner_content_inner">
              <div
                data-bb-version="5.4.2"
                className="bt_bb_button bt_bb_color_scheme_11 bt_bb_icon_position_left bt_bb_style_filled bt_bb_size_medium bt_bb_width_inline bt_bb_shape_inherit bt_bb_target_self bt_bb_text_transform_inherit bt_bb_align_inherit"
                style={{ '--primary-color': '#ffffff', '--secondary-color': '#022068' } as CSSProperties}
              >
                <a href={href} target="_self" className="bt_bb_link" title={label}>
                  <span className="bt_bb_button_text">{label}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Decorative white circle with a soft shadow, drifting on scroll (theme's floating element). */
function FloatingCircle() {
  return (
    <div
      className="bt_bb_floating_element bt_bb_floating_element_horizontal_position_right bt_bb_floating_element_vertical_position_top bt_bb_floating_element_animation_delay_default bt_bb_floating_element_animation_duration_default bt_bb_floating_element_animation_style_ease_out"
      style={{ margin: '6em -8vw 0 0', zIndex: '-1' }}
      data-speed="0.6"
    >
      <div className="bt_bb_floating_element_html" data-speed="0.6">
        <span
          style={{
            width: '124px',
            height: '124px',
            borderRadius: '50%',
            boxShadow: '0 1.25em 4.5em rgba(0,0,0,.1)',
            backgroundColor: 'rgba(255, 255, 255, 1)',
          }}
        ></span>
      </div>
    </div>
  );
}
