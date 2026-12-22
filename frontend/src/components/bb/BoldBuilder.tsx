/**
 * Bold Builder (bold-page-builder plugin) content elements, rendered from data.
 *
 * Reproduces the markup the plugin generates in WordPress, so the plugin's CSS
 * (content_elements.crush.css) and JS (content_elements.js) keep working unchanged.
 * Only the parameters used on this site are modelled; extend as more blocks are migrated.
 *
 * Deliberately not reproduced (editor-only, no effect on the page):
 * - data-bt-override-class: per-breakpoint class overrides. Every value on migrated blocks only
 *   re-applies the default class, so content_elements.js changes nothing.
 * - duplicated class tokens (the plugin repeats the negative-margin classes several times).
 * - the front-end editor toggler <span id="bt_bb_fe_preview_toggler"> and data-templates-time.
 *
 * data-bb-version IS meaningful: `.bt_bb_hidden_lg:not([data-bb-version])` also hides an element
 * above 1400px. Elements get it, except rows/columns with visibility "mobile" (see below).
 */
import type { CSSProperties } from 'react';
import type { BbColumn, BbElement, BbRow, BbSection, BbSpacing, BbVisibility, IconSet, RichText } from '@/content/types';

const BB_VERSION = '5.4.2';

/** Primary/secondary colours of the theme's Bold Builder colour schemes (Avantage). */
const COLOR_SCHEMES: Record<number, [string, string]> = {
  1: ['#ffffff', '#191919'],
  2: ['#191919', '#ffffff'],
  4: ['#ca9e67', '#ffffff'],
  8: ['#022068', '#ffffff'],
};

const cls = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

const spacing = (top?: BbSpacing, bottom?: BbSpacing) =>
  cls(top && `bt_bb_top_spacing_${top}`, bottom && `bt_bb_bottom_spacing_${bottom}`);

/**
 * "desktop": hidden up to 768px. "mobile": hidden from 769px — rendered the way the plugin's
 * legacy rows are (hidden_sm/md/lg without data-bb-version), which hides them on xl too.
 */
const VISIBILITY: Record<BbVisibility, string> = {
  desktop: 'bt_bb_hidden_xs bt_bb_hidden_ms',
  mobile: 'bt_bb_hidden_sm bt_bb_hidden_md bt_bb_hidden_lg',
};
const version = (visibility?: BbVisibility) => (visibility === 'mobile' ? {} : { 'data-bb-version': BB_VERSION });

const icoAttr = (set: IconSet, glyph: string) => ({ [`data-ico-${set}`]: glyph });

export function Section({ section, autop = false }: { section: BbSection; autop?: boolean }) {
  const [primary, secondary] = COLOR_SCHEMES[section.colorScheme];
  return (
    <section
      data-bb-version={BB_VERSION}
      id={`bt_bb_section_${section.id}`}
      className={cls(
        'bt_bb_section',
        `bt_bb_color_scheme_${section.colorScheme}`,
        'bt_bb_layout_boxed_1200 bt_bb_vertical_align_top',
        spacing(section.top, section.bottom),
      )}
      style={{ '--section-primary-color': primary, '--section-secondary-color': secondary, backgroundColor: section.background } as CSSProperties}
    >
      <div className="bt_bb_port">
        <div className="bt_bb_cell">
          <div className="bt_bb_cell_inner">
            {section.rows.map((row, i) => (
              <Row key={i} row={row} autop={autop} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ row, autop }: { row: BbRow; autop: boolean }) {
  return (
    <div
      {...version(row.visibility)}
      className={cls('bt_bb_row', row.columnGap ? `bt_bb_column_gap_${row.columnGap}` : false, row.visibility && VISIBILITY[row.visibility])}
      style={row.columnGap ? ({ '--column-gap': `${row.columnGap}px` } as CSSProperties) : undefined}
    >
      <div className="bt_bb_row_holder">
        {row.columns.map((col, i) => (
          <Column key={i} col={col} autop={autop} />
        ))}
      </div>
    </div>
  );
}

function Column({ col, autop }: { col: BbColumn; autop: boolean }) {
  const r = col.responsive;
  return (
    <div
      {...version(col.visibility)}
      className={cls(
        'bt_bb_column',
        `col-xxl-${col.width} col-xl-${col.width}`,
        r && `col-xs-${r.xs} col-sm-${r.sm} col-md-${r.md} col-lg-${r.lg}`,
        'bt_bb_vertical_align_top',
        `bt_bb_align_${col.align ?? 'left'}`,
        col.order !== undefined && `bt_bb_order_${col.order}`,
        `bt_bb_padding_${col.padding ?? 'normal'}`,
        col.visibility && VISIBILITY[col.visibility],
      )}
      style={{ '--column-width': String(col.width) } as CSSProperties}
      data-width={String(col.width)}
    >
      <div className="bt_bb_column_content">
        <div className="bt_bb_column_content_inner">
          {col.elements.map((el, i) => (
            <Element key={i} el={el} autop={autop} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Element({ el, autop }: { el: BbElement; autop: boolean }) {
  switch (el.type) {
    case 'heading':
      return <Headline text={el.text} superheadline={el.superheadline} />;
    case 'contact':
      // Gold icon + text line; the text is also the link title.
      return (
        <Icon colorScheme={4} style="borderless" size="xsmall" href={el.href} target="_self" iconSet="fontawesome5solid" glyph={el.glyph} text={el.text} />
      );
    case 'social':
      // Round filled icon without text.
      return <Icon colorScheme={8} style="filled" size="small" minWidth="3em" href={el.href} target="_blank" iconSet={el.iconSet} glyph={el.glyph} />;
    case 'space':
      return <Separator top={el.top} bottom={el.bottom} />;
    case 'image':
      return <BbImage {...el} />;
    case 'text':
      return <Text parts={el.parts} color={el.color} autop={autop} />;
  }
}

/** Headline (h5, bold), with an optional small "superheadline" above a dash. */
export function Headline({ text, superheadline }: { text: string; superheadline?: string }) {
  const [primary, secondary] = COLOR_SCHEMES[1];
  return (
    <header
      data-bb-version={BB_VERSION}
      className={cls(
        'bt_bb_headline bt_bb_font_weight_900 bt_bb_color_scheme_1',
        superheadline ? 'bt_bb_dash_top bt_bb_superheadline bt_bb_superheadline_outside' : 'bt_bb_dash_none',
        'bt_bb_size_extrasmall bt_bb_align_inherit',
      )}
      style={{ '--primary-color': primary, '--secondary-color': secondary } as CSSProperties}
    >
      {superheadline && (
        <div className="bt_bb_headline_superheadline_outside">
          <span className="bt_bb_headline_superheadline">{superheadline}</span>
        </div>
      )}
      <h5 className="bt_bb_headline_tag">
        <span className="bt_bb_headline_content">
          <span>
            <b>{text}</b>
          </span>
        </span>
      </h5>
    </header>
  );
}

type IconProps = {
  colorScheme: number;
  style: 'borderless' | 'filled';
  size: 'xsmall' | 'small';
  minWidth?: string;
  href: string;
  target: '_self' | '_blank';
  iconSet: IconSet;
  glyph: string;
  text?: string;
};

export function Icon({ colorScheme, style, size, minWidth, href, target, iconSet, glyph, text }: IconProps) {
  const [primary, secondary] = COLOR_SCHEMES[colorScheme];
  return (
    <div
      data-bb-version={BB_VERSION}
      className={`bt_bb_icon bt_bb_color_scheme_${colorScheme} bt_bb_style_${style} bt_bb_size_${size} bt_bb_shape_circle bt_bb_align_inherit`}
      style={{ ...(minWidth && { minWidth }), '--icon-primary-color': primary, '--icon-secondary-color': secondary } as CSSProperties}
    >
      <a href={href} target={target} title={text} {...icoAttr(iconSet, glyph)} className="bt_bb_icon_holder">
        {text !== undefined && <span>{text}</span>}
      </a>
    </div>
  );
}

/** Invisible vertical spacer. */
export function Separator({ top, bottom }: { top?: BbSpacing; bottom?: BbSpacing }) {
  return <div data-bb-version={BB_VERSION} className={cls('bt_bb_separator bt_bb_border_style_none', spacing(top, bottom))}></div>;
}

type ImageProps = Extract<BbElement, { type: 'image' }>;

/** Image in a fixed-height box; WebP variant (EWWW Image Optimizer) served next to the original. */
export function BbImage({ src, width, height, title, align, boxHeight, lazy = true }: ImageProps) {
  return (
    <div
      data-bb-version={BB_VERSION}
      className={cls(
        'bt_bb_image bt_bb_shape_square bt_bb_target_self',
        `bt_bb_align_${align}`,
        'bt_bb_hover_style_simple bt_bb_content_display_always bt_bb_content_align_middle',
        'bt_bb_top_negative_margin_none bt_bb_bottom_negative_margin_none bt_bb_right_negative_margin_none bt_bb_left_negative_margin_none',
        'bt_bb_fill_background_color_full',
      )}
      style={{ height: `${boxHeight}px`, overflow: 'hidden' }}
    >
      <span>
        <picture>
          <source srcSet={`${src}.webp`} type="image/webp" />
          {/* Plain <img>: next/image would change the markup the theme CSS/JS expect. alt = URL, as WordPress emitted it. */}
          <img
            loading={lazy ? 'lazy' : undefined}
            decoding="async"
            width={String(width)}
            height={String(height)}
            src={src}
            className="attachment-full size-full"
            alt={src}
            data-full_image_src={src}
            title={title}
            data-eio="p"
          />
        </picture>
      </span>
    </div>
  );
}

/**
 * Rich text block: one paragraph.
 *
 * autop: the block as it comes out of WordPress' wpautop (non-Bold-Builder pages run the footer
 * template through it): `<div …></p>\n<p …>text</p>\n<p>\n</div>`, which the browser parses
 * into an empty paragraph, the text paragraph and a paragraph holding a newline.
 */
export function Text({ parts, color, autop = false }: { parts: RichText; color?: string; autop?: boolean }) {
  const p = (
    <p style={color ? { color } : undefined}>
      {parts.map((part, i) => (typeof part === 'string' ? part : <strong key={i}>{part.strong}</strong>))}
    </p>
  );
  return (
    <div data-bb-version={BB_VERSION} className="bt_bb_text">
      {autop ? (
        <>
          <p />
          {'\n'}
          {p}
          {'\n'}
          <p>{'\n'}</p>
        </>
      ) : (
        <>
          {p}
          {'\n'}
        </>
      )}
    </div>
  );
}
