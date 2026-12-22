import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseFragment, serialize } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml, type NormalizeOptions } from '@/test/html';
import type { BbPage } from '@/content/pages';
import { BbSection } from './BbSection';
import type { Lang } from '@/content/types';
import { UnsupportedError } from './errors';
import { SERVED } from '@/content/pages/served';

// Every exported page, section by section, against the content area WordPress rendered
// (snapshots saved by scripts/legacy/export-bb-pages.mjs).
type Entry = { wpId: number; lang: string; url: string; name: string; fixture: boolean };
const ROOT = path.resolve(import.meta.dirname, '../../../..');
const manifest: Entry[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/pages/manifest.json'), 'utf8'));
const loadPage = (e: Entry): BbPage => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/pages', e.lang, `${e.name}.json`), 'utf8'));
const loadFixture = (e: Entry) => fs.readFileSync(path.join(ROOT, 'src/test/fixtures/pages', e.lang, `${e.name}.html`), 'utf8');

type El = DefaultTreeAdapterMap['element'];
const isEl = (n: unknown): n is El => !!n && typeof n === 'object' && 'tagName' in n;

/** Top-level <section>s of the WordPress content area, as HTML. */
function wpSections(html: string): string[] {
  const frag = parseFragment(html);
  const wrapper = frag.childNodes.find(isEl)!;
  return wrapper.childNodes.filter((n): n is El => isEl(n) && n.tagName === 'section').map((s) => {
    const f = parseFragment('');
    f.childNodes.push(s);
    return serialize(f);
  });
}

// Raw WordPress HTML also has comments, scripts and inline handlers the app never renders.
const normalization: NormalizeOptions = {
  attrs: (attrs) => boldBuilderNormalization.attrs!(attrs.filter((a) => !/^on/i.test(a.name))),
  dropElement: (attrs) =>
    boldBuilderNormalization.dropElement!(attrs) ||
    (attrs.some((a) => a.name === 'rel' && a.value === 'preload') && attrs.some((a) => a.name === 'as' && a.value === 'image')) ||
    // Portfolio tiles: WordPress leaves the grid empty and fills it by AJAX; the tiles' markup is
    // checked against the AJAX responses in src/components/site/HomeSections.test.tsx.
    attrs.some((a) => a.name === 'class' && a.value.split(/\s+/).includes('bt_bb_masonry_portfolio_tiles_content')),
};
const clean = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[\s\S]*?<\/script>/gi, '');

type Status = 'OK' | 'DIFF' | string;
function check(e: Entry): Status[] {
  const page = loadPage(e);
  const expected = wpSections(loadFixture(e));
  return expected.map((wp, i) => {
    try {
      const actual = normalizedHtml(<BbSection page={page} lang={e.lang as Lang} index={i} />, normalization);
      const exp = normalizeHtml(clean(wp), normalization);
      if (actual !== exp && process.env.BB_DUMP) {
        const base = path.join(process.env.BB_DUMP, `${e.lang}-${e.name}-${i}`);
        fs.writeFileSync(`${base}-actual.html`, actual.replace(/></g, '>\n<'));
        fs.writeFileSync(`${base}-expected.html`, exp.replace(/></g, '>\n<'));
      }
      return actual === exp ? 'OK' : 'DIFF';
    } catch (err) {
      if (err instanceof UnsupportedError) return err.message.replace('Bold Builder: not supported yet: ', '');
      throw err;
    }
  });
}

const pages = manifest.filter((e) => e.fixture);


describe('pages rendered by the engine', () => {
  const verified = pages.filter((e) => SERVED.includes(`${e.lang}/${e.name}`));
  it('every served page has a WordPress snapshot', () => {
    expect(SERVED.filter((k) => !pages.some((e) => `${e.lang}/${e.name}` === k))).toEqual([]);
  });
  if (!verified.length) it.todo('no page verified yet');
  else
    it.each(verified)('$lang/$name matches WordPress', (e) => {
      expect(check(e).filter((s) => s !== 'OK')).toEqual([]);
    });
});

// BB_PAGES_REPORT=<file>: per-page status of every section, for planning.
describe.runIf(process.env.BB_PAGES_REPORT)('pages coverage report', () => {
  it('reports', () => {
    const lines = pages.map((e) => {
      const s = check(e);
      const ok = s.filter((x) => x === 'OK').length;
      return `${ok === s.length ? 'FULL' : ok + '/' + s.length}\t${e.lang}/${e.name}\t${s.map((x, i) => (x === 'OK' ? '' : `${i}:${x}`)).filter(Boolean).join(' | ')}`;
    });
    fs.writeFileSync(process.env.BB_PAGES_REPORT!, lines.join('\n') + '\n');
  });
});
