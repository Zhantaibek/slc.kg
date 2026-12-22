/**
 * Ports of WordPress text formatting (wp-includes/formatting.php) applied to text blocks:
 * wpautop (paragraphs and line breaks) and wptexturize (typographic dashes, quotes, ellipses).
 */

const ALLBLOCKS =
  '(?:table|thead|tfoot|caption|col|colgroup|tbody|tr|td|th|div|dl|dd|dt|ul|ol|li|pre|form|map|area|blockquote|address|style|p|h[1-6]|hr|fieldset|legend|section|article|aside|hgroup|header|footer|nav|figure|figcaption|details|menu|summary)';

/** Splits HTML into text and tags/comments (wp_html_split, simplified: no CDATA). */
function htmlSplit(s: string): string[] {
  return s.split(/(<!--[\s\S]*?(?:-->|$)|<[^>]*>?)/);
}

/** wp_replace_in_html_tags: replaces only inside tags and comments. */
function replaceInTags(s: string, from: string, to: string): string {
  return htmlSplit(s)
    .map((part, i) => (i % 2 === 1 ? part.split(from).join(to) : part))
    .join('');
}

/** PHP trim() and \s (without /u) are ASCII-only: U+00A0 is not whitespace there. */
const phpTrim = (x: string) => x.replace(/^[ \t\n\r\0\v]+|[ \t\n\r\0\v]+$/g, '');

export function wpautop(input: string, br = true): string {
  if (phpTrim(input) === '') return '';
  let text = input + '\n';
  const preTags = new Map<string, string>();
  if (text.includes('<pre')) {
    const parts = text.split('</pre>');
    const last = parts.pop()!;
    text = '';
    parts.forEach((part, i) => {
      const start = part.indexOf('<pre');
      if (start < 0) {
        text += part;
        return;
      }
      const name = `<pre wp-pre-tag-${i}></pre>`;
      preTags.set(name, part.slice(start) + '</pre>');
      text += part.slice(0, start) + name;
    });
    text += last;
  }
  text = text.replace(/<br[ \t\n\r\v\f]*\/?>[ \t\n\r\v\f]*<br[ \t\n\r\v\f]*\/?>/g, '\n\n');
  text = text.replace(new RegExp(`(<${ALLBLOCKS}[ \\t\\n\\r\\v\\f/>])`, 'g'), '\n\n$1');
  text = text.replace(new RegExp(`(</${ALLBLOCKS}>)`, 'g'), '$1\n\n');
  text = text.replace(/(<hr[ \t\n\r\v\f]*?\/?>)/g, '$1\n\n');
  text = text.replace(/\r\n|\r/g, '\n');
  text = replaceInTags(text, '\n', ' <!-- wpnl --> ');
  if (text.includes('<option')) {
    text = text.replace(/[ \t\n\r\v\f]*<option/g, '<option').replace(/<\/option>[ \t\n\r\v\f]*/g, '</option>');
  }
  if (text.includes('</object>')) {
    text = text.replace(/(<object[^>]*>)[ \t\n\r\v\f]*/g, '$1').replace(/[ \t\n\r\v\f]*<\/object>/g, '</object>');
    text = text.replace(/[ \t\n\r\v\f]*(<\/?(?:param|embed)[^>]*>)[ \t\n\r\v\f]*/g, '$1');
  }
  if (text.includes('<source') || text.includes('<track')) {
    text = text.replace(/([<[](?:audio|video)[^>\]]*[>\]])[ \t\n\r\v\f]*/g, '$1');
    text = text.replace(/[ \t\n\r\v\f]*([<[]\/(?:audio|video)[>\]])/g, '$1');
    text = text.replace(/[ \t\n\r\v\f]*(<(?:source|track)[^>]*>)[ \t\n\r\v\f]*/g, '$1');
  }
  if (text.includes('<figcaption')) {
    text = text.replace(/[ \t\n\r\v\f]*(<figcaption[^>]*>)/g, '$1').replace(/<\/figcaption>[ \t\n\r\v\f]*/g, '</figcaption>');
  }
  text = text.replace(/\n\n+/g, '\n\n');
  const paragraphs = text.split(/\n[ \t\n\r\v\f]*\n/).filter((p) => p !== '');
  text = paragraphs.map((p) => `<p>${p.replace(/^\n+|\n+$/g, '')}</p>\n`).join('');
  text = text.replace(/<p>[ \t\n\r\v\f]*<\/p>/g, '');
  text = text.replace(/<p>([^<]+)<\/(div|address|form)>/g, '<p>$1</p></$2>');
  text = text.replace(new RegExp(`<p>[ \\t\\n\\r\\v\\f]*(</?${ALLBLOCKS}[^>]*>)[ \\t\\n\\r\\v\\f]*</p>`, 'g'), '$1');
  text = text.replace(/<p>(<li.+?)<\/p>/g, '$1');
  text = text.replace(/<p><blockquote([^>]*)>/gi, '<blockquote$1><p>');
  text = text.split('</blockquote></p>').join('</p></blockquote>');
  text = text.replace(new RegExp(`<p>[ \\t\\n\\r\\v\\f]*(</?${ALLBLOCKS}[^>]*>)`, 'g'), '$1');
  text = text.replace(new RegExp(`(</?${ALLBLOCKS}[^>]*>)[ \\t\\n\\r\\v\\f]*</p>`, 'g'), '$1');
  if (br) {
    text = text.replace(/<(script|style|svg|math)[\s\S]*?<\/\1>/g, (m) => m.replace(/\n/g, '<WPPreserveNewline />'));
    text = text.split('<br>').join('<br />').split('<br/>').join('<br />');
    text = text.replace(/(?<!<br \/>)[ \t\n\r\v\f]*\n/g, '<br />\n');
    text = text.split('<WPPreserveNewline />').join('\n');
  }
  text = text.replace(new RegExp(`(</?${ALLBLOCKS}[^>]*>)[ \\t\\n\\r\\v\\f]*<br />`, 'g'), '$1');
  text = text.replace(/<br \/>([ \t\n\r\v\f]*<\/?(?:p|li|div|dl|dd|dt|th|pre|td|ul|ol)[^>]*>)/g, '$1');
  text = text.replace(/\n<\/p>$/, '</p>');
  for (const [name, html] of preTags) text = text.split(name).join(html);
  if (text.includes('<!-- wpnl -->')) text = text.split(' <!-- wpnl --> ').join('\n').split('<!-- wpnl -->').join('\n');
  return text;
}

/**
 * wptexturize, the rules that matter for this site's texts: dashes, ellipsis, quotes and
 * apostrophes, primes and the multiplication sign. Text inside tags, <code>/<pre>/<script>/<style>
 * and shortcodes is left alone, as in WordPress.
 */
/** Typographic characters WordPress takes from the site language's translations. */
export type Typography = { enDash: string; emDash: string; openQuote: string; closeQuote: string };
const DEFAULT_TYPO: Typography = { enDash: '&#8211;', emDash: '&#8212;', openQuote: '&#8220;', closeQuote: '&#8221;' };
/** ru_RU translates the spaced hyphen to an em dash and double quotes to guillemets. */
export const TYPOGRAPHY: Record<string, Typography> = {
  ru: { enDash: '&#8212;', emDash: '&#8212;', openQuote: '&#171;', closeQuote: '&#187;' },
  ky: DEFAULT_TYPO,
  en: DEFAULT_TYPO,
};

export function wptexturize(input: string, typo: Typography = DEFAULT_TYPO): string {
  if (input.trim() === '') return input;
  const parts = input.split(/(<!--[\s\S]*?-->|<[^>]*>|\[[^\]]*\])/);
  const skipTags = /^<(\/?)(pre|code|kbd|style|script|tt)\b/i;
  let skip = 0;
  return parts
    .map((part, i) => {
      if (i % 2 === 1) {
        const m = skipTags.exec(part);
        if (m) skip += m[1] ? -1 : part.endsWith('/>') ? 0 : 1;
        return part;
      }
      if (skip > 0 || part === '') return part;
      return texturizeText(part, typo);
    })
    .join('');
}

const STATIC: [string, string][] = [
  ['...', '&#8230;'],
  ['``', '&#8220;'],
  ["''", '&#8221;'],
  [' (tm)', ' &#8482;'],
];

function texturizeText(s: string, typo: Typography): string {
  let t = s;
  // Dashes (wptexturize $dynamic for "---", " -- ", "--", " - "; xn-- domains kept).
  t = t.replace(/---/g, typo.emDash);
  t = t.replace(/(^|\s)--(\s|$)/g, `$1${typo.emDash}$2`);
  t = t.replace(/(?<!xn)--/g, typo.enDash);
  t = t.replace(/(^|\s)-(\s|$)/g, `$1${typo.enDash}$2`);
  for (const [from, to] of STATIC) t = t.split(from).join(to);
  // 9x9 -> 9×9
  t = t.replace(/\b(\d(?:[\d.,]*\d)?)x(\d[\d.,]*)\b/g, '$1&#215;$2');
  // Apostrophes and single quotes.
  t = t.replace(/'(\d\d)'(?=$|[.,:;!?)}\-\]]|&gt;|\s)/g, '&#8217;$1&#8217;');
  t = t.replace(/'(\d\d(?:&#8217;|')?s)/g, '&#8217;$1');
  t = t.replace(/(^|[\s([{"\-]|&#8211;|&#8212;|&nbsp;|&#91;|&lt;)'/g, '$1&#8216;');
  t = t.replace(/(\d)'/g, '$1&#8242;');
  t = t.replace(/([^\s])'([^\s])/g, '$1&#8217;$2');
  t = t.replace(/'/g, '&#8217;');
  // Double quotes.
  // Double quotes, left to right: an opening quote after a space/bracket/dash; after a digit, a quote is
  // a double prime (9″) unless it closes an open quote (wptexturize_primes).
  let open = 0;
  t = t.replace(/"/g, (_, at: number, all: string) => {
    const before = all.slice(0, at);
    const after = all[at + 1] ?? '';
    if (/(^|[\s([{\-]|&#8211;|&#8212;|&nbsp;|&#91;|&lt;)$/.test(before) && !/\s/.test(after) && after !== '') {
      open++;
      return typo.openQuote;
    }
    if (/\d$/.test(before) && open === 0) return '&#8243;';
    open = Math.max(0, open - 1);
    return typo.closeQuote;
  });
  return t;
}
