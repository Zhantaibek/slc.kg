export type Lang = 'ky' | 'ru' | 'en';

/** One entry of a navigation menu (mirrors a WordPress nav menu item). */
export type MenuItem = {
  /** WordPress menu item ID. Kept because theme CSS/JS and analytics may target #menu-item-N. */
  id: number;
  label: string;
  /** null renders an <a> without href (a heading that only opens its sub-menu). */
  href: string | null;
  /** WordPress link type: a page, a custom URL, a category, … */
  type: 'post_type' | 'custom' | 'taxonomy' | 'post_type_archive';
  /** Linked object kind: 'page', 'post', 'category', 'custom', … */
  object: string;
  /** ID of the linked page/term (0 for custom links). Used for WordPress-style "current" classes. */
  objectId: number;
  /** Extra CSS classes set in the menu editor, e.g. "btMenuAlternateHoverDesign". */
  cssClasses?: string[];
  children?: MenuItem[];
};

export type Menu = {
  /** id attribute of the <ul>, as WordPress generated it from the menu name. */
  htmlId: string;
  items: MenuItem[];
};

export type SocialLink = {
  href: string;
  /** Icon font attribute: data-ico-<iconSet> */
  iconSet: 'fontawesome' | 'fontawesome5brands' | 'fontawesome5solid' | 'fontawesome5regular';
  /** Glyph code point in the icon font (private use area). */
  glyph: string;
};

export type HeaderContent = {
  lang: Lang;
  homeHref: string;
  logo: { light: string; dark: string };
  menu: Menu;
};
