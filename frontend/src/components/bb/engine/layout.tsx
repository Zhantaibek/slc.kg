/**
 * Layout elements: section, row, column (bold-page-builder/content_elements/bt_bb_*.php,
 * with the Avantage theme filters from php/after_framework/functions.php).
 */
import { atts, Classes, colorScheme, hex2rgb, version, type ElementRenderer } from './element';
import { h } from './html';
import { UnsupportedError } from './errors';
import { attachment, contentImage, imageSrc, originalFile } from './media';

export const section: ElementRenderer = (node, ctx) => {
  const a = atts(node, {
    layout: '', full_screen: '', vertical_align: '', top_spacing: '', bottom_spacing: '', color_scheme: '', background_color: '',
    background_image: '', lazy_load: 'no', background_overlay: '', background_video_yt: '', background_video_mp4: '',
    background_video_ogg: '', background_video_webm: '', parallax: '', top_section_coverage_image: '', bottom_section_coverage_image: '',
    allow_content_outside: '', show_boxed_content: '', background_position: '', background_size: '', parallax_offset: '',
    parallax_zoom_start: '1', parallax_zoom_end: '1', parallax_blur_start: '0', parallax_blur_end: '0', parallax_opacity_start: '1',
    parallax_opacity_end: '1',
  });
  for (const k of ['background_video_yt', 'background_video_mp4', 'background_video_ogg', 'background_video_webm'] as const) {
    if (a[k] !== '') throw new UnsupportedError(`bt_bb_section ${k}`);
  }
  const c = new Classes(['bt_bb_section'], false);
  let style = a.el_style;
  const scheme = colorScheme(a.color_scheme);
  if (scheme?.colors) style += `; --section-primary-color:${scheme.colors[0]}; --section-secondary-color:${scheme.colors[1]};`;
  if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
  if (a.background_color !== '') style += `;background-color:${a.background_color};`;
  if (a.layout !== '') c.add(`bt_bb_layout_${a.layout}`);
  if (a.full_screen === 'yes') c.add('bt_bb_full_screen');
  if (a.vertical_align !== '') c.add(`bt_bb_vertical_align_${a.vertical_align}`);
  // Background image: a holder div, lazy-loaded by the plugin script (blank.gif until in view).
  const holder = ['bt_bb_background_image_holder'];
  const holderAttrs: Record<string, string> = {};
  let holderStyle = '';
  const bgUrl = a.background_image === '' ? '' : /^\d+$/.test(a.background_image) ? fullImageUrl(a.background_image) : a.background_image;
  if (bgUrl !== '') {
    if (a.lazy_load === 'yes') {
      holderStyle = " background-image: url('/wp-content/plugins/bold-page-builder/img/blank.gif');";
      holderAttrs['data-background_image_src'] = bgUrl;
      holder.push('btLazyLoadBackground');
    } else holderStyle = ` background-image:url('${bgUrl}');`;
    if (a.parallax !== '') {
      holderAttrs['data-parallax'] = a.parallax;
      holderAttrs['data-parallax-offset'] = String(parseInt(a.parallax_offset, 10) || 0);
      holder.push('bt_bb_parallax');
    }
    const num = (v: string, d: number) => String(v !== '' ? parseFloat(v) || 0 : d);
    holderAttrs['data-parallax-zoom-start'] = num(a.parallax_zoom_start, 1);
    holderAttrs['data-parallax-zoom-end'] = num(a.parallax_zoom_end, 1);
    holderAttrs['data-parallax-blur-start'] = num(a.parallax_blur_start, 0);
    holderAttrs['data-parallax-blur-end'] = num(a.parallax_blur_end, 0);
    holderAttrs['data-parallax-opacity-start'] = num(a.parallax_opacity_start, 1);
    holderAttrs['data-parallax-opacity-end'] = num(a.parallax_opacity_end, 1);
  }
  if (a.background_overlay !== '') c.add(`bt_bb_background_overlay_${a.background_overlay}`);
  // Images covering the top / bottom edge of the section.
  const coverage = (['top', 'bottom'] as const).flatMap((pos) => {
    const id = a[`${pos}_section_coverage_image`];
    if (id === '') return [];
    const att = attachment(id);
    if (!att) return [];
    c.add(`bt_bb_${pos}_section_coverage_image`, `bt_bb_section_with_${pos}_coverage_image`);
    const alt = att.alt !== '' ? att.alt : `bt_bb_section_${pos}_section_coverage_image`;
    return [h('div', { class: `bt_bb_section_${pos}_section_coverage_image` }, contentImage(att, originalFile(att), { alt }))];
  });
  // Theme bt_bb_section_style
  if (a.background_position !== '') style += `background-position:${a.background_position};`;
  if (a.background_size !== '') style += `background-size:${a.background_size};`;
  c.dataOverride('top_spacing', a.top_spacing).dataOverride('bottom_spacing', a.bottom_spacing).animation(node);
  c.hidden(a.responsive);
  // Theme bt_bb_section_class
  if (a.allow_content_outside === 'yes') c.add('bt_bb_section_allow_content_outside');
  if (a.show_boxed_content === 'yes') c.add('bt_bb_section_show_boxed_content');
  if (a.show_boxed_content === 'left') c.add('bt_bb_section_show_left_boxed_content');
  if (a.show_boxed_content === 'right') c.add('bt_bb_section_show_right_boxed_content');
  // WordPress uses uniqid() for sections without an id; a stable counter keeps renders deterministic.
  const id = a.el_id !== '' ? a.el_id : `bt_bb_section${ctx.uid().toString(16).padStart(13, '0')}`;
  return h(
    'section',
    { ...version(node), id, class: c.toString() + (a.el_class !== '' ? ` ${a.el_class}` : ''), style: style || undefined, 'data-bt-override-class': c.overrideAttr() },
    bgUrl !== '' ? h('div', { class: 'bt_bb_background_image_holder_wrapper' }, h('div', { class: holder.join(' '), ...holderAttrs, style: holderStyle })) : null,
    h('div', { class: 'bt_bb_port' }, h('div', { class: 'bt_bb_cell' }, h('div', { class: 'bt_bb_cell_inner' }, ctx.children(node.children)))),
    ...coverage,
  );
};

/** Attachment id or URL -> URL ("" when the attachment no longer exists). */
const imageUrl = (v: string) => (/^[0-9]+$/.test(v) ? fullImageUrl(v) : v);

/** wp_get_attachment_image_src( $id, 'full' )[0], or "" when the attachment no longer exists. */
function fullImageUrl(id: string): string {
  const att = attachment(id);
  return att ? imageSrc(att, 'full')[0] : '';
}

const ROW_WIDTH: Record<string, string[]> = {
  boxed_1200: [],
  boxed_1200_left: ['bt_bb_row_push_left'],
  boxed_1200_left_content_wide: ['bt_bb_row_push_left', 'bt_bb_content_wide'],
  boxed_1200_right: ['bt_bb_row_push_right'],
  boxed_1200_right_content_wide: ['bt_bb_row_push_right', 'bt_bb_content_wide'],
  boxed_1200_left_right: ['bt_bb_row_push_right', 'bt_bb_row_push_left'],
  boxed_1200_left_right_content_wide: ['bt_bb_row_push_right', 'bt_bb_row_push_left', 'bt_bb_content_wide'],
};

function rowWidthClasses(rowWidth: string): string[] {
  if (rowWidth === '' || rowWidth === 'default') return [];
  const m = /^boxed_(1200|1400)(.*)$/.exec(rowWidth);
  const extra = m ? ROW_WIDTH[`boxed_1200${m[2]}`] : undefined;
  if (!m || !extra) return [`bt_bb_row_width_${rowWidth}`];
  return [...extra, `bt_bb_row_width_boxed_${m[1]} bt_bb_row_width_boxed`];
}

export const row: ElementRenderer = (node, ctx) => {
  const a = atts(node, { column_gap: '', row_width: '', color_scheme: '', background_color: '', opacity: '' });
  const outer = ['bt_bb_row', ...rowWidthClasses(a.row_width)];
  const c = new Classes(['']);
  if (a.el_class !== '') c.add(a.el_class);
  // Theme: el_style moves to the holder; the row's own style starts empty.
  const inner = a.el_style.trim() !== '' ? `; ${a.el_style};` : '';
  let style = '';
  if (a.background_color !== '') {
    if (a.background_color.includes('#')) {
      const [r, g, b] = hex2rgb(a.background_color);
      style += ` background-color: rgba(${r}, ${g}, ${b}, ${a.opacity === '' ? 1 : a.opacity});`;
    } else style += `background-color:${a.background_color};`;
  }
  const scheme = colorScheme(a.color_scheme);
  if (scheme?.colors) style += `; --row-primary-color:${scheme.colors[0]}; --row-secondary-color:${scheme.colors[1]};`;
  if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
  if (a.column_gap !== '') {
    c.add(`bt_bb_column_gap_${a.column_gap}`);
    if (/^\d+(\.\d+)?$/.test(a.column_gap)) style += `; --column-gap:${a.column_gap}px;`;
  }
  c.animation(node).hidden(a.responsive);
  return h(
    'div',
    { ...version(node), class: `${outer.join(' ')} ${c}`, style: style || undefined, 'data-bt-override-class': c.overrideAttr(), id: a.el_id || undefined },
    h('div', { class: 'bt_bb_row_holder', style: inner || undefined }, ctx.children(node.children)),
  );
};

export const rowInner: ElementRenderer = (node, ctx) => {
  const a = atts(node, { column_gap: '', row_width: '' });
  const c = new Classes(['bt_bb_row_inner']);
  if (a.el_class !== '') c.add(a.el_class);
  const inner = a.el_style.trim() !== '' ? `; ${a.el_style};` : ''; // theme: style moves to the holder
  if (a.column_gap !== '') c.add(`bt_bb_column_inner_gap_${a.column_gap}`);
  if (a.row_width !== '' && a.row_width !== 'default') c.add(`bt_bb_row_width_${a.row_width}`);
  c.animation(node).hidden(a.responsive);
  return h(
    'div',
    { ...version(node), class: ` ${c}`, id: a.el_id || undefined, 'data-bt-override-class': c.overrideAttr() },
    h('div', { class: 'bt_bb_row_inner_holder', style: inner || undefined }, ctx.children(node.children)),
  );
};

/** "1/4" -> 3 (get_width2); invalid -> 12. */
export function width12(width: string): number {
  const p = width.split('/').map((s) => s.trim());
  if (p.length !== 2 || !p.every((x) => x !== '' && !isNaN(Number(x))) || Number(p[0]) === 0 || Number(p[1]) === 0) return 12;
  const w = (12 * Number(p[0])) / Number(p[1]);
  return w < 1 || w > 12 ? 12 : w;
}
const colClass = (width: string, size: string) => `col-${size}-${String(width12(width)).replace('.', '_')}`;

/** bt_bb_column and bt_bb_column_inner. */
function columnLike(kind: 'column' | 'column_inner'): ElementRenderer {
  const base = `bt_bb_${kind}`;
  return (node, ctx) => {
    const a = atts(node, {
      width: '', width_xl: '', width_lg: '', width_md: '', width_sm: '', width_xs: '', align: 'left', vertical_align: 'top',
      padding: 'normal', order: '', background_image: '', inner_background_image: '', lazy_load: 'no', color_scheme: '',
      inner_color_scheme: '', background_color: '', inner_background_color: '', opacity: '', highlight: '', align_to_edge_column: '',
      background_position: '', background_size: '', inner_background_position: '', inner_background_size: '',
    });
    const c = new Classes([base]);
    const innerC = [`${base}_content`];
    c.add(colClass(a.width, 'xxl'), colClass(a.width_xl !== '' ? a.width_xl : a.width, 'xl'));
    if (a.width_xs !== '') c.add(colClass(a.width_xs, 'xs'));
    if (a.width_sm !== '') c.add(colClass(a.width_sm, 'sm'));
    if (a.width_md !== '') c.add(colClass(a.width_md, 'md'));
    if (a.width_lg !== '') c.add(colClass(a.width_lg, 'lg'));
    if (a.el_class !== '') c.add(a.el_class);
    let style = a.el_style;
    let innerStyle = '';
    const cssVar = kind === 'column' ? 'column' : 'inner-column';
    const scheme = colorScheme(a.color_scheme);
    if (scheme?.colors) style += `; --${cssVar}-primary-color:${scheme.colors[0]}; --${cssVar}-secondary-color:${scheme.colors[1]};`;
    if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
    const innerScheme = colorScheme(a.inner_color_scheme);
    if (innerScheme?.colors) style += `; --${cssVar}-inner-primary-color:${innerScheme.colors[0]}; --${cssVar}-inner-secondary-color:${innerScheme.colors[1]};`;
    if (innerScheme) {
      innerC.push(`bt_bb_inner_color_scheme_${innerScheme.id}`);
      c.add(`bt_bb_inner_color_scheme_${innerScheme.id}`);
      // column_inner adds it once more, looked up by name (bt_bb_get_color_scheme_id)
      if (kind === 'column_inner') innerC.push(`bt_bb_inner_color_scheme_${colorScheme(a.inner_color_scheme)!.id}`);
    }
    if (a.vertical_align !== '') c.add(`bt_bb_vertical_align_${a.vertical_align}`);
    c.dataOverride('align', a.align);
    c.responsive('order', a.order, { ignore: '0' });
    const bg = (color: string) => {
      if (!color.includes('#')) return `background-color:${color};${kind === 'column_inner' ? ' ' : ''}`;
      const [r, g, b] = hex2rgb(color);
      return `background-color:rgba(${r}, ${g}, ${b}, ${a.opacity === '' ? 1 : a.opacity});${kind === 'column_inner' ? ' ' : ''}`;
    };
    if (a.background_color !== '') style += bg(a.background_color);
    if (a.inner_background_color !== '') innerStyle += bg(a.inner_background_color);
    // Background images, lazy-loaded by the plugin script when lazy_load="yes".
    const bgData: Record<string, string> = {};
    const innerBgData: Record<string, string> = {};
    const blank = "background-image:url('/wp-content/plugins/bold-page-builder/img/blank.gif');";
    if (a.background_image !== '') {
      const u = imageUrl(a.background_image);
      if (u) {
        if (a.lazy_load === 'yes') {
          style += blank;
          bgData['data-background_image_src'] = u;
          c.add('btLazyLoadBackground');
        } else style += `background-image:url('${u}');`;
      }
      c.add('bt_bb_column_background_image');
    }
    if (a.inner_background_image !== '') {
      const u = imageUrl(a.inner_background_image);
      if (u) {
        if (a.lazy_load === 'yes') {
          innerStyle += blank;
          innerBgData['data-background_image_src'] = u;
          innerC.push('btLazyLoadBackground');
        } else innerStyle += `background-image:url('${u}');`;
      }
      innerC.push('bt_bb_column_content_background_image');
    }
    const w = String(width12(a.width));
    if (kind === 'column') style += `; --column-width:${w};`;
    // The column's inner style goes through the filter "bt_bb_column" + "_inner_style", which is the
    // theme's bt_bb_column_inner_style (meant for inner columns): it adds the inner-column variables.
    if (kind === 'column') {
      const iv = ['background-inner-position', 'background-inner-size', 'inner-background-inner-position', 'inner-background-inner-size'];
      [a.background_position, a.background_size, a.inner_background_position, a.inner_background_size].forEach((val, i) => {
        if (val !== '') innerStyle += `--${iv[i]}:${val};`;
      });
    }
    // Theme bt_bb_column(_inner)_style
    const v = kind === 'column' ? ['background-position', 'background-size', 'inner-background-position', 'inner-background-size'] : ['background-inner-position', 'background-inner-size', 'inner-background-inner-position', 'inner-background-inner-size'];
    [a.background_position, a.background_size, a.inner_background_position, a.inner_background_size].forEach((val, i) => {
      if (val !== '') style += `--${v[i]}:${val};`;
    });
    c.dataOverride('padding', a.padding).animation(node).hidden(a.responsive);
    // Theme bt_bb_column(_inner)_class
    if (kind === 'column') {
      if (a.align_to_edge_column === 'left') c.add('bt_bb_mobile_align_to_left_edge');
      if (a.align_to_edge_column === 'right') c.add('bt_bb_mobile_align_to_right_edge');
      if (a.align_to_edge_column === 'both') c.add('bt_bb_mobile_align_to_both_edge');
    }
    if (a.highlight === 'yes') c.add('bt_bb_highlight');
    return h(
      'div',
      { ...version(node), id: a.el_id || undefined, class: c.toString(), style: style || undefined, ...bgData, 'data-width': w, 'data-bt-override-class': c.overrideAttr() },
      h(
        'div',
        { class: innerC.join(' '), style: innerStyle || undefined, ...innerBgData },
        h('div', { class: `${base}_content_inner` }, ctx.children(node.children)),
      ),
    );
  };
}

export const column = columnLike('column');
export const columnInner = columnLike('column_inner');
