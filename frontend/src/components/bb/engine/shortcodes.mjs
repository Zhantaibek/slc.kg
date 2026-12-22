// WordPress shortcode parsing (get_shortcode_regex + shortcode_parse_atts), as a tree.
// Plain .mjs so the export script (Node) and the app (TypeScript, see shortcodes.d.mts) share it.

const TAG = /\[(\[?)(\/?)([A-Za-z0-9_-]+)((?:[^\]"']|"[^"]*"|'[^']*')*?)(\/?)\](\]?)/g;

/** shortcode_parse_atts: name="v", name='v', name=v; positional values are ignored (unused here). */
export function parseAtts(text) {
  const atts = {};
  const re = /([\w-]+)\s*=\s*"([^"]*)"(?:\s|$)|([\w-]+)\s*=\s*'([^']*)'(?:\s|$)|([\w-]+)\s*=\s*([^\s'"]+)(?:\s|$)/g;
  const clean = text.replace(/[ ​]/g, ' ');
  let m;
  while ((m = re.exec(clean))) {
    if (m[1] !== undefined) atts[m[1].toLowerCase()] = m[2];
    else if (m[3] !== undefined) atts[m[3].toLowerCase()] = m[4];
    else if (m[5] !== undefined) atts[m[5].toLowerCase()] = m[6];
  }
  return atts;
}

/**
 * Parses content into [string | { tag, atts, children? }]. A shortcode is enclosing when a matching
 * closing tag follows (children set), otherwise self-closing (no children), as in WordPress.
 * [[escaped]] shortcodes stay text.
 */
export function parseShortcodes(content) {
  const root = { tag: '#root', atts: {}, children: [] };
  const stack = [root];
  let last = 0;
  const pushText = (t) => {
    if (!t) return;
    const kids = stack[stack.length - 1].children;
    if (typeof kids[kids.length - 1] === 'string') kids[kids.length - 1] += t;
    else kids.push(t);
  };
  for (const m of content.matchAll(TAG)) {
    const [whole, open, closing, name, attText, selfClose, close] = m;
    pushText(content.slice(last, m.index));
    last = m.index + whole.length;
    if (open === '[' && close === ']') {
      pushText(whole.slice(1, -1));
      continue;
    }
    if (closing) {
      const i = stack.findLastIndex((n) => n.tag === name);
      if (i <= 0) {
        pushText(whole);
        continue;
      }
      // Elements opened since then were never closed: they are self-closing, their "children" are siblings.
      while (stack.length - 1 > i) {
        const n = stack.pop();
        const parent = stack[stack.length - 1];
        const kids = n.children;
        delete n.children;
        parent.children.push(...kids);
      }
      stack.pop();
      continue;
    }
    const node = { tag: name, atts: parseAtts(attText) };
    stack[stack.length - 1].children.push(node);
    if (!selfClose) {
      node.children = [];
      stack.push(node);
    }
  }
  pushText(content.slice(last));
  while (stack.length > 1) {
    const n = stack.pop();
    const kids = n.children;
    delete n.children;
    stack[stack.length - 1].children.push(...kids);
  }
  return root.children;
}
