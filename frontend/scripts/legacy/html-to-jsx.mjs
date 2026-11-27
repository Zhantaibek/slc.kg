// Convert a parse5 node tree into JSX source that renders *exactly* the same DOM.
// - Tree comes from parse5 (spec-compliant), so nesting matches what browsers build.
// - Every text node is emitted as a JS string literal to keep whitespace byte-exact.
// - <script> elements are not emitted; they are collected for ordered loading after hydration.
// - Inline event handlers (onclick="...") become data-legacy-on* attributes, bound at runtime.

const ATTR_MAP = {
  class: 'className', for: 'htmlFor', 'http-equiv': 'httpEquiv', 'accept-charset': 'acceptCharset',
  tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', minlength: 'minLength',
  colspan: 'colSpan', rowspan: 'rowSpan', srcset: 'srcSet', crossorigin: 'crossOrigin',
  autocomplete: 'autoComplete', autoplay: 'autoPlay', autofocus: 'autoFocus', frameborder: 'frameBorder',
  allowfullscreen: 'allowFullScreen', enctype: 'encType', novalidate: 'noValidate', datetime: 'dateTime',
  contenteditable: 'contentEditable', spellcheck: 'spellCheck', playsinline: 'playsInline', usemap: 'useMap',
  cellpadding: 'cellPadding', cellspacing: 'cellSpacing', referrerpolicy: 'referrerPolicy',
  fetchpriority: 'fetchPriority', inputmode: 'inputMode', formnovalidate: 'formNoValidate',
  marginwidth: 'marginWidth', marginheight: 'marginHeight', itemprop: 'itemProp', itemscope: 'itemScope',
  itemtype: 'itemType', itemid: 'itemID', itemref: 'itemRef', charset: 'charSet', accesskey: 'accessKey',
  hreflang: 'hrefLang', enterkeyhint: 'enterKeyHint', nomodule: 'noModule', srclang: 'srcLang',
  allowtransparency: 'allowTransparency', 'xlink:href': 'xlinkHref', 'xml:space': 'xmlSpace',
  'xml:lang': 'xmlLang', 'xmlns:xlink': 'xmlnsXlink', 'xlink:title': 'xlinkTitle',
};
const BOOLEAN_ATTRS = new Set(['disabled', 'checked', 'selected', 'readonly', 'required', 'multiple', 'autoplay',
  'controls', 'loop', 'muted', 'playsinline', 'allowfullscreen', 'hidden', 'async', 'defer', 'novalidate', 'open',
  'itemscope', 'autofocus', 'default', 'reversed', 'nomodule', 'formnovalidate', 'inert']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// React rejects whitespace text inside these
const NO_WS_CHILDREN = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup', 'html', 'head']);

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

export function cssToObject(css) {
  const out = {};
  let depth = 0, cur = '', parts = [];
  for (const ch of css) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  parts.push(cur);
  for (const p of parts) {
    const i = p.indexOf(':');
    if (i < 0) continue;
    const prop = p.slice(0, i).trim();
    const val = p.slice(i + 1).trim();
    if (!prop) continue;
    let key;
    if (prop.startsWith('--')) key = prop;
    else if (prop.startsWith('-ms-')) key = 'ms' + camel(prop.slice(3));
    else if (prop.startsWith('-')) key = camel(prop.slice(1)).replace(/^./, (c) => c.toUpperCase());
    else key = camel(prop.toLowerCase());
    out[key] = val;
  }
  return out;
}

export function createConverter({ rewriteUrl = (s) => s, onScript = () => {}, report = [], replace = () => undefined, serialize } = {}) {
  const attrName = (name) => {
    if (ATTR_MAP[name]) return ATTR_MAP[name];
    if (name.startsWith('data-') || name.startsWith('aria-')) return name;
    if (name.includes('-') || name.includes(':')) return camel(name.replace(':', '-'));
    return name;
  };

  const lit = (s) => JSON.stringify(s);
  // attribute value: always an expression, JSX string attributes cannot contain escapes
  const av = (s) => `{${JSON.stringify(s)}}`;

  function attrsToJsx(node, tag) {
    const out = [];
    const attrs = node.attrs || [];
    for (const a of attrs) {
      let { name } = a;
      if (a.prefix) name = `${a.prefix}:${name}`;
      let value = rewriteUrl(a.value);
      if (/^on[a-z]+$/i.test(name)) {
        out.push(`data-legacy-${name.toLowerCase()}=${av(value)}`);
        report.push(`inline handler ${name} on <${tag}> kept as data-legacy-${name.toLowerCase()}`);
        continue;
      }
      if (name === 'style') {
        out.push(`style={${JSON.stringify(cssToObject(value))}}`);
        continue;
      }
      if (name === 'value' && (tag === 'input' || tag === 'select')) { out.push(`defaultValue=${av(value)}`); continue; }
      if (name === 'checked' && tag === 'input') { out.push('defaultChecked'); continue; }
      if (name === 'selected' && tag === 'option') continue; // handled on <select>
      if (BOOLEAN_ATTRS.has(name.toLowerCase()) && (value === '' || value.toLowerCase() === name.toLowerCase())) {
        out.push(attrName(name));
        continue;
      }
      if (tag === 'a' && name === 'href' && /^\s*javascript:/i.test(value)) {
        report.push(`javascript: href replaced on <a>: ${value}`);
        out.push(`href="#" data-legacy-href=${av(value)}`);
        continue;
      }
      out.push(`${attrName(name)}=${av(value)}`);
    }
    if (tag === 'select') {
      const sel = (node.childNodes || []).flatMap((c) => (c.nodeName === 'optgroup' ? c.childNodes : [c]))
        .find((o) => o.nodeName === 'option' && (o.attrs || []).some((a) => a.name === 'selected'));
      if (sel) {
        const v = (sel.attrs.find((a) => a.name === 'value') || {}).value ?? textOf(sel);
        out.push(`defaultValue=${av(v)}`);
      }
    }
    return out.length ? ' ' + out.join(' ') : '';
  }

  function textOf(n) {
    if (n.nodeName === '#text') return n.value;
    return (n.childNodes || []).map(textOf).join('');
  }

  function convert(node, indent = '', ctx = {}) {
    const name = node.nodeName;
    if (name === '#comment' || name === '#documentType') return '';
    if (name === '#text') {
      if (ctx.parentTag && NO_WS_CHILDREN.has(ctx.parentTag) && !node.value.trim()) return '';
      return `{${lit(rewriteUrl(node.value))}}`;
    }
    const replaced = replace(node);
    if (replaced !== undefined) return replaced;
    const tag = node.tagName;
    if (tag === 'script') {
      const attrs = Object.fromEntries((node.attrs || []).map((a) => [a.name, a.value]));
      onScript({ src: attrs.src ? rewriteUrl(attrs.src) : undefined, code: attrs.src ? undefined : rewriteUrl(textOf(node)), id: attrs.id, type: attrs.type });
      return '';
    }
    const a = attrsToJsx(node, tag);
    if (tag === 'style') {
      return `<style${a} dangerouslySetInnerHTML={{ __html: ${lit(rewriteUrl(textOf(node)))} }} />`;
    }
    if (tag === 'noscript') {
      return `<noscript${a} dangerouslySetInnerHTML={{ __html: ${lit(rewriteUrl(serialize ? serialize(node) : textOf(node)))} }} />`;
    }
    if (tag === 'textarea') {
      return `<textarea${a} defaultValue=${av(textOf(node))} />`;
    }
    if (VOID.has(tag)) return `<${tag}${a} />`;
    const children = (tag === 'template' ? node.content.childNodes : node.childNodes) || [];
    const inner = children.map((c) => convert(c, indent + '  ', { ...ctx, parentTag: tag })).filter(Boolean);
    if (!inner.length) return `<${tag}${a}></${tag}>`;
    return `<${tag}${a}>\n${indent}  ${inner.join(`\n${indent}  `)}\n${indent}</${tag}>`;
  }

  return { convert, report };
}
