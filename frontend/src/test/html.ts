import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseFragment, serialize } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

type Node = DefaultTreeAdapterMap['node'];

/**
 * Renders a React element to HTML and normalises it for comparison:
 * parsed the way a browser would, attributes sorted by name (attribute order has no effect
 * on rendering). Text, whitespace and element order are kept exactly.
 */
export function normalizedHtml(el: ReactElement): string {
  const frag = parseFragment(renderToStaticMarkup(el));
  const sortAttrs = (n: Node) => {
    if ('attrs' in n && n.attrs) n.attrs.sort((a, b) => a.name.localeCompare(b.name));
    if ('childNodes' in n) n.childNodes.forEach((c) => sortAttrs(c as Node));
  };
  sortAttrs(frag as unknown as Node);
  return serialize(frag);
}
