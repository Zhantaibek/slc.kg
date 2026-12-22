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
  /** Second copy of a menu already on the page: items printed without id attributes. */
  repeated?: boolean;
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

export type IconSet = SocialLink['iconSet'];

/* ---- Bold Builder blocks (rendered by src/components/bb/BoldBuilder.tsx) ---- */

export type BbSpacing = 'none' | '40' | 'extra_small' | 'small' | 'normal' | 'medium' | 'large' | 'extra_large';
/** desktop: shown from 769px; mobile: shown up to 768px. Omitted: always shown. */
export type BbVisibility = 'desktop' | 'mobile';
/** Paragraph text: plain strings and bold runs. */
export type RichText = (string | { strong: string })[];

export type BbElement =
  | { type: 'heading'; text: string; superheadline?: string }
  /** Contact line: gold icon + text, e.g. a phone number or address. */
  | { type: 'contact'; text: string; href: string; glyph: string }
  /** Round social-network icon. */
  | { type: 'social'; href: string; iconSet: IconSet; glyph: string }
  | { type: 'space'; top?: BbSpacing; bottom?: BbSpacing }
  | {
      type: 'image';
      src: string;
      width: number;
      height: number;
      title: string;
      align: 'inherit' | 'left' | 'center';
      /** Height of the image box, px. */
      boxHeight: number;
      /**
       * loading="lazy" (WordPress lazy-loads images after the first three on the page). Set by the
       * component that knows the page, e.g. SiteFooter; omitted means lazy.
       */
      lazy?: boolean;
    }
  | { type: 'text'; parts: RichText; color?: string };

export type BbColumn = {
  /** Width in 12ths on large screens. */
  width: number;
  /** Widths on smaller breakpoints; omitted — the theme default. */
  responsive?: { xs: number; sm: number; md: number; lg: number };
  align?: 'left' | 'center';
  padding?: 'normal' | 'none';
  order?: number;
  visibility?: BbVisibility;
  elements: BbElement[];
};

export type BbRow = { columnGap?: number; visibility?: BbVisibility; columns: BbColumn[] };

export type BbSection = {
  /** Stable id (WordPress generates a random one per request). */
  id: string;
  colorScheme: 1 | 2;
  background: string;
  top?: BbSpacing;
  bottom?: BbSpacing;
  rows: BbRow[];
};

export type FooterContent = {
  sections: BbSection[];
  /** Bottom link bar (only the Kyrgyz footer has one). */
  menu?: Menu;
};

/* ---- Home page ---- */

/** A completed project (WordPress "portfolio" post), shown as a tile. */
export type Project = {
  title: string;
  href: string;
  /** Slugs of its portfolio categories (none on the site at the moment). */
  categories: string[];
  /** Tile image (1280px-wide variant). */
  image: string;
  imageFull: string;
  /** Image height / width: the tile's aspect ratio. */
  hw: number;
  /** Plain-text excerpt, already trimmed by WordPress (ends with "..."). */
  excerpt: string;
};

/** Headline + "More" button shared by the home page content blocks. */
export type HomeSectionHeading = {
  top: BbSpacing;
  /** Headline: a bold part (may be empty), then underlined lines (separated by <br>). */
  title: { bold: string; underline: string[] };
  more: { label: string; href: string };
};

/** A portfolio category (projects page filter). */
export type ProjectCategory = { slug: string; name: string };

export type ProjectsSectionContent = HomeSectionHeading & { projects: Project[] };

/** A news post in the "latest news" block. */
export type NewsItem = {
  title: string;
  href: string;
  /** 640×640 thumbnail. */
  image: string;
};

export type NewsSectionContent = HomeSectionHeading & { news: NewsItem[] };
