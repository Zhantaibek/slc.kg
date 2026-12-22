// One-off extraction of the "latest news" block of the home pages into src/content/news.ts.
// After that the TS file is the source of truth (until news come from a CMS).
//
//   node scripts/legacy/extract-news.mjs
//
// Read from the imported markup (src/legacy/generated/<lang>/home/sections/Section07.tsx), which is
// what the equivalence test compares against. The importer writes every value as a JSON string
// literal, so plain regular expressions are enough. (The WordPress REST API ignores the language.)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const OUT = path.join(ROOT, 'src', 'content', 'news.ts');
const LANGS = ['ky', 'ru', 'en'];
const str = '"(?:[^"\\\\]|\\\\.)*"';

const news = {};
for (const lang of LANGS) {
  const tsx = fs.readFileSync(path.join(ROOT, 'src', 'legacy', 'generated', lang, 'home', 'sections', 'Section07.tsx'), 'utf8');
  const blocks = tsx.split('className={"bt_bb_latest_posts_item"}').slice(1);
  if (blocks.length !== 6) throw new Error(`${lang}: expected 6 news items, found ${blocks.length}`);
  news[lang] = blocks.map((b, i) => {
    const one = (re) => {
      const m = new RegExp(re).exec(b);
      if (!m) throw new Error(`${lang} #${i}: no match for ${re}`);
      return JSON.parse(m[1]);
    };
    const href = one(`<a href=\\{(${str})\\} target`);
    const alt = one(`alt=\\{(${str})\\}`);
    const title = one(`className=\\{"bt_bb_latest_posts_item_title"\\}>\\s*<a [^>]*>\\s*\\{(${str})\\}`);
    if (alt !== title || one(`title=\\{(${str})\\}`) !== title) throw new Error(`${lang} #${i}: alt/title differ from the heading`);
    return { title, href, image: one(`data-image_src=\\{(${str})\\}`) };
  });
}

fs.writeFileSync(
  OUT,
  `// Latest news shown on the home pages (6 per language, newest first).
// Extracted once from the imported WordPress markup by scripts/legacy/extract-news.mjs; edit by hand from now on.
import type { Lang, NewsItem } from './types';

export const latestNews: Record<Lang, NewsItem[]> = ${JSON.stringify(news, null, 2)};
`,
);
console.log(`news: ${LANGS.map((l) => `${l} ${news[l].length}`).join(', ')} -> ${path.relative(ROOT, OUT)}`);
