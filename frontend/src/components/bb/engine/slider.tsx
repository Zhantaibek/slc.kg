/**
 * Content slider (slick) and its items, and the theme's floating image.
 * bold-page-builder/content_elements/bt_bb_content_slider(_item), theme bt_bb_floating_image.
 */
import { atts, Classes, version, type ElementRenderer } from './element';
import { h } from './html';
import { attachment, imageSrc } from './media';
import { image } from './content';

export const contentSlider: ElementRenderer = (node, ctx) => {
  const a = atts(node, {
    height: '', show_dots: '', animation: 'slide', direction: 'default', gap: '', arrows_size: '', pause_on_hover: '',
    slides_to_show: '', additional_settings: '', auto_play: '', dots_style: '', arrows_style: '', arrows_position: '',
  });
  const c = new Classes(['bt_bb_content_slider']);
  const sliderClass = ['slick-slider'];
  if (a.el_class !== '') c.add(a.el_class);
  if (a.gap !== '') c.add(`bt_bb_gap_${a.gap}`);
  if (a.arrows_size !== '') c.add(`bt_bb_arrows_size_${a.arrows_size}`);
  if (a.show_dots !== '') c.add(`bt_bb_show_dots_${a.show_dots}`);
  if (a.height !== '') c.add(`bt_bb_height_${a.height}`);
  if (a.animation !== '') c.add(`bt_bb_animation_${a.animation}`);

  let slick = '{ "lazyLoad": "progressive", "cssEase": "ease-out", "speed": "600", "accessibility": false';
  let slidesToShow = a.slides_to_show;
  if (a.animation === 'fade') {
    slick += ', "fade": true';
    sliderClass.push('fade');
    slidesToShow = '1';
  }
  if (a.arrows_size !== 'no_arrows') {
    slick +=
      ', "prevArrow": "<button type=\\"button\\" class=\\"slick-prev\\" aria-label=\\"Previous\\" tabindex=\\"0\\" role=\\"button\\"></button>", "nextArrow": "<button type=\\"button\\" class=\\"slick-next\\" aria-label=\\"Next\\" tabindex=\\"0\\" role=\\"button\\"></button>"';
  } else slick += ', "arrows": false';
  if (a.height !== 'keep-height') slick += ', "adaptiveHeight": true';
  if (a.show_dots !== 'hide') slick += ', "dots": true';
  if (a.auto_play !== '') slick += `,"autoplay": true, "autoplaySpeed": ${parseInt(a.auto_play, 10) || 0}`;
  if (a.pause_on_hover === 'no') slick += ',"pauseOnHover": false';
  let dir: string | undefined;
  if (a.direction === 'rtl') {
    slick += ', "rtl": true';
    dir = 'rtl';
  } else if (a.direction === 'ltr') {
    slick += ', "rtl": false';
    dir = 'ltr';
  }
  let s = slidesToShow.split(',;,');
  if (s.length === 1) s = [s[0], '', '', '', '', '', ''];
  if (s.length === 6) s.splice(0, 0, s[0]);
  const int = (x: string) => parseInt(x, 10) || 0;
  if (s[2] === '') s[2] = s[0];
  if (s[3] === '') s[3] = s[0];
  if (s[4] === '') s[4] = int(s[0]) > 3 ? '3' : s[0];
  if (s[5] === '') s[5] = int(s[0]) > 2 ? '2' : s[0];
  if (s[6] === '') s[6] = int(s[0]) > 1 ? '1' : s[0];
  const sts = s[1] !== undefined && s[1] !== '' ? int(s[1]) : int(s[0]);
  if (sts > 1) {
    slick += `,"slidesToShow": ${sts}`;
    c.add('bt_bb_multiple_slides');
    const bp = (b: number, v: string) => `{ "breakpoint": ${b}, "settings": { "slidesToShow": ${v}, "slidesToScroll": ${v} } }`;
    slick += `, "responsive": [${bp(481, s[6])},${bp(769, s[5])},${bp(993, s[4])},${bp(1201, s[3])},${bp(1401, s[2])}]`;
  }
  const inner = JSON.stringify(node.children ?? []);
  if (/bt_bb_leaflet_map|bt_bb_google_maps|bt_bb_progress_bar|bt_bb_countdown|bt_bb_counter/.test(inner)) slick += ', "infinite": false';
  if (a.additional_settings !== '') slick += `, ${a.additional_settings}`;
  slick += '}';
  c.animation(node).hidden(a.responsive);
  // Theme bt_bb_content_slider_class
  if (a.dots_style !== '') c.add(`bt_bb_dots_style_${a.dots_style}`);
  if (a.arrows_style !== '') c.add(`bt_bb_arrows_style_${a.arrows_style}`);
  if (a.arrows_position !== '') c.add(`bt_bb_arrows_position_${a.arrows_position}`);
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString(), style: a.el_style || undefined, dir, 'data-bt-override-class': c.overrideAttr() },
    h('div', { class: sliderClass.join(' '), 'data-slick': slick }, ctx.children(node.children)),
  );
};

export const contentSliderItem: ElementRenderer = (node, ctx) => {
  const a = atts(node, { image: '', background_overlay: '', image_size: '', show_boxed_content: '' });
  const c = new Classes(['bt_bb_content_slider_item'], false);
  if (a.el_class !== '') c.add(a.el_class);
  let style = a.el_style;
  if (a.image !== '') {
    const att = /^\d+$/.test(a.image) ? attachment(a.image) : undefined;
    const u = /^\d+$/.test(a.image) ? (att ? imageSrc(att, 'full')[0] : '') : a.image;
    if (u) {
      style += `;background-image:url('${u}');`;
      c.add('bt_bb_column_background_image');
    }
  }
  if (a.background_overlay !== '') c.add(`bt_bb_background_overlay_${a.background_overlay}`);
  c.animation(node).hidden(a.responsive);
  // Theme bt_bb_content_slider_item_class
  if (a.show_boxed_content === 'yes') c.add('bt_bb_show_boxed_content');
  if (a.show_boxed_content === 'left') c.add('bt_bb_show_left_boxed_content');
  if (a.show_boxed_content === 'right') c.add('bt_bb_show_right_boxed_content');
  return h(
    'div',
    { ...version(node), id: a.el_id || undefined, class: c.toString(), style: style || undefined },
    h('div', { class: 'bt_bb_content_slider_item_content content' }, ctx.children(node.children)),
  );
};

export const floatingImage: ElementRenderer = (node, ctx) => {
  const a = atts(node, {
    image: '', horizontal_position: 'left', vertical_position: 'top', animation_style: 'ease_out', animation_delay: 'default',
    animation_duration: '', animation_speed: '1.0', lazy_load: 'no',
  });
  const base = 'bt_bb_floating_image';
  const c = new Classes([base], false);
  if (a.el_class !== '') c.add(a.el_class);
  if (a.horizontal_position !== '') c.add(`${base}_horizontal_position_${a.horizontal_position}`);
  if (a.vertical_position !== '') c.add(`${base}_vertical_position_${a.vertical_position}`);
  if (a.animation_delay !== '') c.add(`${base}_animation_delay_${a.animation_delay}`);
  if (a.animation_duration !== '') c.add(`${base}_animation_duration_${a.animation_duration}`);
  if (a.animation_style !== '') c.add(`${base}_animation_style_${a.animation_style}`);
  c.hidden(a.responsive);
  // do_shortcode('[bt_bb_image image="…" size="full" lazy_load="…" ignore_fe_editor="true"]')
  const inner =
    a.image !== ''
      ? h(
          'div',
          { class: `${base}_image`, 'data-speed': a.animation_speed },
          image({ tag: 'bt_bb_image', atts: { image: a.image, size: 'full', lazy_load: a.lazy_load, ignore_fe_editor: 'true' } }, ctx),
        )
      : null;
  return h('div', { ...version(node), id: a.el_id || undefined, class: c.toString(), style: a.el_style || undefined, 'data-speed': a.animation_speed }, inner);
};
