/** A parsed shortcode: enclosing ones have children (possibly empty), self-closing ones don't. */
export type BbShortcode = { tag: string; atts: Record<string, string>; children?: BbNode[] };
/** Text between shortcodes (HTML) or a shortcode. */
export type BbNode = string | BbShortcode;

export function parseAtts(text: string): Record<string, string>;
export function parseShortcodes(content: string): BbNode[];
