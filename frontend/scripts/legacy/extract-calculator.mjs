// One-off extraction of the leasing calculator plugin (wp-content/plugins/leasing-calculator):
// its texts in three languages and its HTML template, into src/content/leasingCalculator.ts.
// After that the TS file is the source of truth. Read-only; the PHP is parsed, never run.
//
//   node scripts/legacy/extract-calculator.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const PHP = process.env.CALC_PHP || path.resolve(ROOT, '..', '..', 'slc.kg', 'wp-content', 'plugins', 'leasing-calculator', 'leasing-calculator.php');
const OUT = path.join(ROOT, 'src', 'content', 'leasingCalculator.ts');
const src = fs.readFileSync(PHP, 'utf8');
const lines = src.split('\r\n');

// ---- texts: get_i18n() ----
const i18nSrc = src.slice(src.indexOf('private function get_i18n'), src.indexOf('public function ajax_export_schedule'));
const blocks = { ky: /case 'ky':([\s\S]*?)\];/, en: /case 'en':([\s\S]*?)\];/, ru: /default:([\s\S]*?)\];/ };
const i18n = {};
for (const [lang, re] of Object.entries(blocks)) {
  const body = re.exec(i18nSrc)[1];
  i18n[lang] = Object.fromEntries([...body.matchAll(/'(\w+)'\s*=>\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => [m[1], m[2].replace(/\\'/g, "'")]));
}

// ---- template: render_lang() between "ob_start(); ?>" and "<?php return ob_get_clean()" ----
const start = lines.findIndex((l) => l.trim() === 'ob_start(); ?>');
const end = lines.findIndex((l, i) => i > start && l.trim() === '<?php');
// PHP drops the newline right after "?>"; the indentation before the closing "<?php" is output.
let tpl = lines.slice(start + 1, end).join('\r\n') + '\r\n' + lines[end].slice(0, lines[end].indexOf('<?php'));
if (/[`\\]|\$\{/.test(tpl)) throw new Error('template contains characters that need escaping');
// PHP also drops the newline that directly follows any other "?>".
tpl = tpl.replace(/\?>\r\n/g, '?>');
const reps = [
  [/<\?php echo esc_attr\(\$lang\); \?>/g, '${escAttr(lang)}'],
  [/<\?php echo esc_attr\(wp_json_encode\(\$i18n\)\); \?>/g, '${escAttr(wpJsonEncode(t))}'],
  [/<\?php echo esc_html\(\$i18n\['(\w+)'\]\); \?>/g, '${escHtml(t.$1)}'],
  [/<\?php echo esc_attr\(\$i18n\['(\w+)'\]\); \?>/g, '${escAttr(t.$1)}'],
];
for (const [re, to] of reps) tpl = tpl.replace(re, to);
if (tpl.includes('<?')) throw new Error(`unhandled PHP in template: ${tpl.slice(tpl.indexOf('<?'), tpl.indexOf('<?') + 80)}`);
// Template literals turn a literal CRLF into LF: keep the CR as an escape.
tpl = tpl.replace(/\r\n/g, '\\r\n');

fs.writeFileSync(
  OUT,
  `// Leasing calculator (plugin "leasing-calculator"): texts and the server-rendered markup.
// Extracted once by scripts/legacy/extract-calculator.mjs; edit by hand from now on.
// The markup is kept byte-for-byte (CRLF line ends and indentation, as the PHP template printed it);
// its behaviour is src/components/calculator/LeasingCalculator.tsx, the maths src/lib/leasing.ts.
import type { Lang } from './types';

export const CALCULATOR_TEXTS = ${JSON.stringify(i18n, null, 2)} as const satisfies Record<Lang, Record<string, string>>;

export type CalculatorTexts = (typeof CALCULATOR_TEXTS)[Lang];

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
/** esc_html / esc_attr */
const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);
const escAttr = escHtml;
/** wp_json_encode: non-ASCII as \\uXXXX, "/" as "\\/". */
const wpJsonEncode = (v: unknown) =>
  JSON.stringify(v)
    .replace(/[\\u007f-\\uffff]/g, (c) => '\\\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
    .replace(/\\//g, '\\\\/');

/** The calculator's HTML as the plugin's shortcode printed it. */
export function calculatorMarkup(lang: Lang): string {
  const t: Record<string, string> = CALCULATOR_TEXTS[lang];
  return \`${tpl}\`;
}
`,
);
console.log(`calculator: ${Object.keys(i18n).map((l) => `${l} ${Object.keys(i18n[l]).length} texts`).join(', ')} -> ${path.relative(ROOT, OUT)}`);
