/**
 * Content elements: headline, separator (the deprecated v1 the Avantage theme uses), floating element
 * (theme element). Markup as in their PHP handle_shortcode().
 */
import { atts, Classes, colorScheme, hex2rgb, version, type ElementRenderer } from './element';
import type { ReactNode } from 'react';
import { decodeEntities, h, html, nl2br } from './html';
import { attachment, attachmentImage, imageSrc } from './media';
import { TYPOGRAPHY, wpautop, wptexturize } from './formatting';
import { UnsupportedError } from './errors';

export const headline: ElementRenderer = (node) => {
  const a = atts(node, {
    headline: '', html_tag: '', font: '', font_size: '', font_weight: '', text_transform: '', superheadline_font_weight: '',
    superheadline_text_transform: '', subheadline_font_weight: '', subheadline_text_transform: '', color_scheme: '', color: '',
    supertitle_position: '', dash: '', align: '', url: '', target: '', superheadline: '', subheadline: '', size: '',
    semitransparent_text: '',
  });
  const superheadline = decodeEntities(a.superheadline);
  const subheadline = decodeEntities(a.subheadline);
  const text = decodeEntities(a.headline);

  const c = new Classes(['bt_bb_headline']);
  if (a.el_class !== '') c.add(a.el_class);
  // The font itself is enqueued in <head> (bt_bb_enqueue_google_font; kept in the imported head assets).
  const customFont = a.font !== '' && a.font !== 'inherit' ? decodeURIComponent(a.font.replace(/\+/g, ' ')) : '';
  const tagStyleParts = [customFont && `font-family:'${customFont}'`, a.font_size !== '' && `font-size:${a.font_size}`].filter(Boolean);
  const tagStyle = tagStyleParts.length ? tagStyleParts.join('; ') : undefined;
  if (a.font_weight !== '') c.add(`bt_bb_font_weight_${a.font_weight}`);
  if (a.text_transform !== '') c.add(`bt_bb_text_transform_${a.text_transform}`);
  if (a.superheadline_font_weight !== '') c.add(`bt_bb_superheadline_font_weight_${a.superheadline_font_weight}`);
  if (a.superheadline_text_transform !== '') c.add(`bt_bb_superheadline_text_transform_${a.superheadline_text_transform}`);
  if (a.subheadline_font_weight !== '') c.add(`bt_bb_subheadline_font_weight_${a.subheadline_font_weight}`);
  if (a.subheadline_text_transform !== '') c.add(`bt_bb_subheadline_text_transform_${a.subheadline_text_transform}`);
  let style = a.el_style;
  if (customFont) style += `;font-family:'${customFont}'`;
  const scheme = colorScheme(a.color_scheme);
  if (scheme?.colors) style += `; --primary-color:${scheme.colors[0]}; --secondary-color:${scheme.colors[1]};`;
  if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
  if (a.color !== '') style += `;color:${a.color};border-color:${a.color};`;
  if (a.dash !== '') c.add(`bt_bb_dash_${a.dash}`);
  const outside = superheadline !== '' && a.supertitle_position === 'outside';
  if (superheadline !== '') c.add('bt_bb_superheadline', outside && 'bt_bb_superheadline_outside');
  if (subheadline !== '') c.add('bt_bb_subheadline');
  c.dataOverride('size', a.size).dataOverride('align', a.align).animation(node).hidden(a.responsive);
  if (a.semitransparent_text !== '') c.add(' bt_bb_semitransparent_subheadline'); // theme filter (sic: leading space)

  const superSpan = superheadline !== '' ? `<span class="bt_bb_headline_superheadline">${superheadline}</span>` : '';
  const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // A linked headline: the title attribute is the text without tags.
  const linked =
    text !== '' && a.url !== ''
      ? `<a href="${attr(bbUrl(a.url))}" target="${attr(a.target || '_self')}" title="${attr(text.replace(/[\n\r]/g, ' ').replace(/<[^>]*>/g, ''))}">${text}</a>`
      : text;
  const content = nl2br(text !== '' ? `<span class="bt_bb_headline_content"><span>${linked}</span></span>` : '');
  const tag = a.html_tag.slice(0, 2);
  return h(
    'header',
    { ...version(node), id: a.el_id || undefined, class: c.toString() + (a.el_class !== '' ? ` ${a.el_class}` : ''), style: style || undefined, 'data-bt-override-class': c.overrideAttr() },
    outside ? h('div', { class: 'bt_bb_headline_superheadline_outside' }, html(superSpan)) : null,
    content !== '' || (superSpan !== '' && !outside) ? h(tag, { style: tagStyle, class: 'bt_bb_headline_tag' }, html((outside ? '' : superSpan) + content)) : null,
    subheadline !== '' ? html(nl2br(`<div class="bt_bb_headline_subheadline">${subheadline}</div>`)) : null,
  );
};

export const separator: ElementRenderer = (node) => {
  const a = atts(node, { top_spacing: '', bottom_spacing: '', border_style: '', border_width: '' });
  const c = new Classes(['bt_bb_separator'], false);
  if (a.el_class !== '') c.add(a.el_class);
  if (a.border_style !== '') c.add(`bt_bb_border_style_${a.border_style}`);
  let style = a.el_style;
  if (a.border_width !== '') {
    style += `; border-width: ${a.border_width}`;
    if (a.border_style === 'none') style += '; border-color: transparent; border-style: solid;';
  }
  c.dataOverride('top_spacing', a.top_spacing).dataOverride('bottom_spacing', a.bottom_spacing).hidden(a.responsive);
  return h('div', {
    ...version(node),
    id: a.el_id || undefined,
    class: c.toString() + (a.el_class !== '' ? ` ${a.el_class}` : ''),
    style: style || undefined,
    'data-bt-override-class': c.overrideAttr(),
  });
};

export const floatingElement: ElementRenderer = (node) => {
  const a = atts(node, {
    background_image: '', background_color: '', inline_css_style: '', horizontal_position: 'left', vertical_position: 'top',
    animation_style: 'ease_out', animation_delay: 'default', animation_duration: '', animation_speed: '1.0', lazy_load: 'no',
  });
  const base = 'bt_bb_floating_element';
  const c = new Classes([base]);
  if (a.el_class !== '') c.add(a.el_class);
  if (a.horizontal_position !== '') c.add(`${base}_horizontal_position_${a.horizontal_position}`);
  if (a.vertical_position !== '') c.add(`${base}_vertical_position_${a.vertical_position}`);
  if (a.animation_delay !== '') c.add(`${base}_animation_delay_${a.animation_delay}`);
  if (a.animation_duration !== '') c.add(`${base}_animation_duration_${a.animation_duration}`);
  if (a.animation_style !== '') c.add(`${base}_animation_style_${a.animation_style}`);
  let span = a.inline_css_style;
  if (a.background_color !== '') {
    if (a.background_color.includes('#')) {
      const [r, g, b] = hex2rgb(a.background_color);
      span += `background-color: rgba(${r}, ${g}, ${b}, 1);`;
    } else span += `background-color:${a.background_color};`;
  }
  // Background image: set directly even when lazy (the theme only adds the lazy-load marker).
  let bgData: string | undefined;
  if (a.background_image !== '') {
    const att = attachment(a.background_image);
    if (att) {
      const u = imageSrc(att, 'full')[0];
      span += `background-image:url('${u}');`;
      if (a.lazy_load === 'yes') {
        bgData = u;
        c.add('btLazyLoadBackground');
      }
    }
  }
  c.hidden(a.responsive);
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString(), style: a.el_style || undefined, 'data-background_image_src': bgData, 'data-speed': a.animation_speed },
    h('div', { class: `${base}_html`, 'data-speed': a.animation_speed }, h('span', { style: span || undefined })),
  );
};

/** bt_bb_get_url: links are used as given ("javascript:" neutralised). */
const bbUrl = (link: string) => (/javascript(:|&#58;|&amp;#58;)/i.test(link) ? '#' : link);

export const image: ElementRenderer = (node, ctx) => {
  const a = atts(node, {
    image: '', size: '', shape: '', lazy_load: 'no', image_height: '', align: '', show_caption: '', caption: '', url: '', target: '',
    hover_style: '', content_display: '', content_background_color: '', content_background_opacity: '', content_align: '',
    ignore_fe_editor: '', fill_background_color: '',
  });
  if (a.hover_style === 'scroll') throw new UnsupportedError('bt_bb_image hover_style=scroll');
  const c = new Classes(['bt_bb_image']);
  const url = a.url.trim();
  if (a.el_class !== '') c.add(a.el_class);
  let style = a.el_style;
  if (a.image_height !== '') style += `height:${a.image_height}; overflow: hidden;`;
  if (a.shape !== '') c.add(`bt_bb_shape_${a.shape}`);
  let target = a.target;
  let link = url !== '#lightbox' ? bbUrl(url) : url;
  if (url === '#lightbox') target = '_lightbox';
  if (target !== '') c.add(`bt_bb_target${target}`);
  if (target === '_lightbox') {
    c.add('bt_bb_use_lightbox');
    target = '_blank';
    if (url === '') link = '#lightbox';
  }
  c.dataOverride('align', a.align);
  if (a.hover_style !== '') c.add(`bt_bb_hover_style_${a.hover_style}`);
  c.dataOverride('content_display', a.content_display);
  if (a.content_align !== '') c.add(`bt_bb_content_align_${a.content_align}`);

  let alt = a.caption;
  let title = a.caption;
  let img: ReactNode = null;
  if (a.image !== '' && /^\d+$/.test(a.image)) {
    const att = attachment(a.image);
    if (!att) return null; // get_post() found nothing: the plugin outputs nothing
    if (alt === '') alt = att.alt;
    if (alt === '') alt = att.excerpt;
    if (title === '') title = att.title;
    const [src] = imageSrc(att, a.size);
    if (alt === '') alt = src;
    const [full] = a.size === 'full' ? [src] : imageSrc(att, 'full');
    img = attachmentImage(a.image, a.size, { 'data-full_image_src': full, alt, title: title !== '' ? title : undefined }, ctx.priority, a.lazy_load !== 'yes');
  } else if (a.image !== '') {
    img = h('img', { src: a.image, title: title || undefined, alt: alt || undefined, loading: a.lazy_load === 'yes' ? 'lazy' : undefined });
  } else if (!a.ignore_fe_editor) {
    img = h('img', { src: '/wp-content/plugins/bold-page-builder/img/placeholder.png', alt: 'Placeholder image', title: 'Placeholder image' });
  }
  let out = link ? h('a', { href: link, target, title: title !== '' ? title : undefined }, img) : h('span', {}, img);
  if (a.show_caption === 'yes') out = h('figure', {}, out, h('figcaption', {}, html(a.caption)));

  const kids = node.children ?? [];
  const hasContent = kids.some((k) => typeof k !== 'string' || k.trim() !== '');
  if (hasContent) c.add('bt_bb_content_exists');
  c.animation(node);
  // Theme: negative margins (responsive overrides), in the order the theme registers them.
  for (const p of ['top_negative_margin', 'bottom_negative_margin', 'right_negative_margin', 'left_negative_margin']) {
    if (p in node.atts) c.dataOverride(p, node.atts[p]);
  }
  c.hidden(a.responsive);
  if (a.fill_background_color !== '') c.add(`bt_bb_fill_background_color_${a.fill_background_color}`);

  let contentStyle: string | undefined;
  if (a.content_background_color !== '') {
    if (a.content_background_color.includes('#')) {
      const [r, g, b] = hex2rgb(a.content_background_color);
      contentStyle = `background-color: rgba(${r}, ${g}, ${b}, ${a.content_background_opacity === '' ? 1 : a.content_background_opacity});`;
    } else contentStyle = `background-color:${a.content_background_color};`;
  }
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString(), style: style || undefined, 'data-bt-override-class': c.overrideAttr() },
    out,
    hasContent
      ? h('div', { class: 'bt_bb_image_content', style: contentStyle }, h('div', { class: 'bt_bb_image_content_flex' }, h('div', { class: 'bt_bb_image_content_inner' }, ctx.children(kids))))
      : null,
  );
};

export const button: ElementRenderer = (node) => {
  const a = atts(node, {
    text: '', icon: '', icon_position: '', url: '', target: '', color_scheme: '', font: '', font_weight: '', text_transform: '',
    style: '', size: '', width: '', shape: '', align: 'inherit',
  });
  const customFont = a.font !== '' && a.font !== 'inherit' ? decodeURIComponent(a.font.replace(/\+/g, ' ')) : '';
  const c = new Classes(['bt_bb_button']);
  if (a.el_class !== '') c.add(a.el_class);
  let style = a.el_style;
  const scheme = colorScheme(a.color_scheme);
  if (scheme?.colors) style += `; --primary-color:${scheme.colors[0]}; --secondary-color:${scheme.colors[1]};`;
  if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
  if (a.icon_position !== '') c.add(`bt_bb_icon_position_${a.icon_position}`);
  if (a.style !== '') c.add(`bt_bb_style_${a.style}`);
  c.dataOverride('size', a.size);
  if (a.width !== '') c.add(`bt_bb_width_${a.width}`);
  if (a.shape !== '') c.add(`bt_bb_shape_${a.shape}`);
  let target = a.target;
  if (target !== '') c.add(`bt_bb_target${target}`);
  if (target === '_lightbox') {
    c.add('bt_bb_use_lightbox');
    target = '_blank';
  }
  if (a.font_weight !== '') c.add(`bt_bb_font_weight_${a.font_weight}`);
  if (a.text_transform !== '') c.add(`bt_bb_text_transform_${a.text_transform}`);
  c.dataOverride('align', a.align);
  if (target === '') target = '_self';
  c.animation(node).hidden(a.responsive);
  const label = decodeEntities(a.text);
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString(), style: style || undefined, 'data-bt-override-class': c.overrideAttr() },
    h(
      'a',
      { href: bbUrl(a.url === '' ? '#' : a.url), target, class: 'bt_bb_link', title: label },
      a.text !== '' ? h('span', { class: 'bt_bb_button_text', style: customFont ? `font-family:'${customFont}'` : undefined }, html(a.text)) : null,
      a.icon !== '' && a.icon !== 'no_icon' ? iconHtml(a.icon) : null,
    ),
  );
};

export const text: ElementRenderer = (node, ctx) => {
  const a = atts(node, {});
  const kids = node.children ?? [];
  if (kids.some((k) => typeof k !== 'string')) throw new UnsupportedError('bt_bb_text with shortcodes inside');
  const content = (kids as string[]).join('');
  const c = new Classes(['bt_bb_text'], false);
  if (a.el_class !== '') c.add(a.el_class);
  c.animation(node).hidden(a.responsive);
  // PHP: strpos( $content, '[' ) == 0 is also true when there is no "[" at all (false == 0).
  const raw = (content.indexOf('[') <= 0) && content.endsWith(']');
  return h('div', { ...version(node), id: a.el_id || undefined, class: c.toString(), style: a.el_style || undefined }, html(raw ? content : wptexturize(wpautop(content), TYPOGRAPHY[ctx.lang])));
};

/**
 * Theme bt_bb_icon::get_html: "<set>_<hex>" -> <span|a data-ico-<set>="&#x<hex>;" class="bt_bb_icon_holder">.
 * The glyph comes from the icon font via CSS (attr(data-ico-…)).
 */
export function iconHtml(icon: string, text = '', url = '', urlTitle = '', target = ''): ReactNode {
  const set = icon.slice(0, -5);
  const code = icon.slice(-4);
  const link = bbUrl(url);
  let title = urlTitle;
  if (text !== '' && title === '') title = text.replace(/<[^>]*>/g, '');
  const glyph = /^[0-9a-f]{1,6}$/i.test(code) ? String.fromCodePoint(parseInt(code, 16)) : '';
  const attrs = { [`data-ico-${set}`]: glyph, class: 'bt_bb_icon_holder' };
  const inner = text !== '' ? h('span', {}, html(text)) : null;
  if (link === '') return h('span', attrs, inner);
  return h('a', { href: link, target: target !== '' ? target : '_self', title: title !== '' ? title : undefined, ...attrs }, inner);
}

export const service: ElementRenderer = (node) => {
  const a = atts(node, {
    icon: '', title: '', html_tag: 'div', text: '', url: '', target: '', color_scheme: '', style: '', size: '', shape: '', align: '',
    colored_icon: 'no_icon', colored_icon_color_scheme: '', font_weight: '', vertical_align: '', highlight: '', semitransparent_text: '',
  });
  if (a.colored_icon !== '' && a.colored_icon !== 'no_icon') throw new UnsupportedError('bt_bb_service colored_icon');
  const c = new Classes(['bt_bb_service'], false);
  if (a.el_class !== '') c.add(a.el_class);
  let style = a.el_style;
  const scheme = colorScheme(a.color_scheme);
  if (scheme?.colors) style += `; --service-primary-color:${scheme.colors[0]}; --service-secondary-color:${scheme.colors[1]};`;
  if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
  const iconScheme = colorScheme(a.colored_icon_color_scheme);
  if (iconScheme?.colors) style += `; --service-colored-icon-primary-color:${iconScheme.colors[0]}; --service-colored-icon-secondary-color:${iconScheme.colors[1]};`;
  if (iconScheme) c.add(`bt_bb_colored_icon_color_scheme_${iconScheme.id}`);
  if (a.style !== '') c.add(`bt_bb_style_${a.style}`);
  if (a.shape !== '') c.add(`bt_bb_shape_${a.shape}`);
  c.dataOverride('size', a.size).dataOverride('align', a.align);
  if (a.font_weight !== '') c.add(`bt_bb_font_weight_${a.font_weight}`);
  if (a.vertical_align !== '') c.add(`bt_bb_vertical_align_${a.vertical_align}`);
  if (a.highlight) c.add(`bt_bb_highlight_service_${a.highlight}`);
  if (a.semitransparent_text) c.add(`bt_bb_semitransparent_text_${a.semitransparent_text}`);
  const link = bbUrl(a.url);
  const title = link !== '' && a.title !== '' ? `<a href="${link.replace(/"/g, '&quot;')}" target="${a.target}">${a.title}</a>` : a.title;
  const iconTitle = title.replace(/<[^>]*>/g, '');
  c.hidden(a.responsive);
  const showIcon = (a.icon !== '' && a.colored_icon === '') || a.colored_icon === 'no_icon';
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString() + (a.el_class !== '' ? ` ${a.el_class}` : ''), style: style || undefined, 'data-bt-override-class': c.overrideAttr() },
    showIcon ? iconHtml(a.icon, '', link, iconTitle, a.target) : null,
    h(
      'div',
      { class: 'bt_bb_service_content' },
      title !== '' ? h(a.html_tag, { class: 'bt_bb_service_content_title' }, html(title)) : null,
      a.text !== '' ? h('div', { class: 'bt_bb_service_content_text' }, html(nl2br(a.text))) : null,
    ),
  );
};

export const accordion: ElementRenderer = (node, ctx) => {
  const a = atts(node, { color_scheme: '', style: '', shape: '', closed: '' });
  const c = new Classes(['bt_bb_accordion'], false);
  if (a.el_class !== '') c.add(a.el_class);
  let style = a.el_style;
  const scheme = colorScheme(a.color_scheme);
  if (scheme?.colors) style += `; --accordion-primary-color:${scheme.colors[0]}; --accordion-secondary-color:${scheme.colors[1]};`;
  if (scheme) c.add(`bt_bb_color_scheme_${scheme.id}`);
  if (a.style !== '') c.add(`bt_bb_style_${a.style}`);
  if (a.shape !== '') c.add(`bt_bb_shape_${a.shape}`);
  c.animation(node).hidden(a.responsive);
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString(), style: style || undefined, 'data-closed': a.closed === 'closed' ? 'closed' : undefined },
    ctx.children(node.children),
  );
};

export const accordionItem: ElementRenderer = (node, ctx) => {
  const a = atts(node, { title: '' });
  const c = new Classes(['bt_bb_accordion_item'], false);
  c.animation(node).hidden(a.responsive);
  return h(
    'div',
    { ...version(node), class: c.toString() },
    h('div', { class: 'bt_bb_accordion_item_title' }, html(a.title)),
    // No wpautop here (the plugin removed it).
    h('div', { class: 'bt_bb_accordion_item_content' }, ctx.children(node.children)),
  );
};

/**
 * Raw HTML block (base64 in the shortcode). Rendered through html(), which drops scripts, inline
 * handlers and javascript: URLs: the old site was compromised, raw blocks are not trusted as-is.
 */
export const rawContent: ElementRenderer = (node) => {
  const a = atts(node, { raw_content: '' });
  const c = new Classes(['bt_bb_raw_content'], false);
  c.animation(node);
  const decoded = Buffer.from(a.raw_content, 'base64').toString('utf8');
  return h('div', { ...version(node), class: c.toString() }, html(decoded));
};

/** Theme counter: each digit is a 0–9 reel the theme script rolls to its value; other characters stay text. */
export const counter: ElementRenderer = (node) => {
  const a = atts(node, { number: '', size: '', font_color: '' });
  const c = new Classes(['bt_bb_counter_holder'], false);
  let style = a.el_style;
  if (a.font_color !== '') style += `color:${a.font_color};`;
  c.dataOverride('size', a.size).hidden(a.responsive);
  const chars = [...a.number];
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString() + (a.el_class !== '' ? ` ${a.el_class}` : ''), style: style || undefined, 'data-bt-override-class': c.overrideAttr() },
    h(
      'span',
      { class: 'bt_bb_counter animate', 'data-digit-length': String(chars.length) },
      ...chars.map((ch, i) =>
        h(
          'span',
          { class: `onedigit p${chars.length - i} d${ch}`, 'data-digit': ch },
          ...(/^\d$/.test(ch)
            ? [...Array.from({ length: 10 }, (_, j) => h('span', { class: `n${j}` }, String(j))), h('span', { class: 'n0' }, '0')]
            : [h('span', { class: 't' }, ch)]),
        ),
      ),
    ),
  );
};
