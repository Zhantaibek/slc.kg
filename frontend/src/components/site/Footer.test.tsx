import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { footer } from '@/content/footer';
import { header } from '@/content/header';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml } from '@/test/html';
import { SiteFooter } from './Footer';
import { imagesBefore } from '@/components/bb/engine/media';
import { published } from '@/components/bb/engine/element';
import * as kyHome from '@/legacy/generated/ky/home';
import * as ruHome from '@/legacy/generated/ru/home';
import * as enHome from '@/legacy/generated/en/home';

// The data-driven footer must render what WordPress rendered on each imported page
// (modulo Bold Builder editor-only attributes, see boldBuilderNormalization).
const cases = [
  { lang: 'ru', path: '/ru/home/', legacy: ruHome },
  { lang: 'en', path: '/en/home-english/', legacy: enHome },
] as const;

describe.each(cases)('footer $lang on $path', ({ lang, path, legacy }) => {
  it('matches WordPress markup', () => {
    const actual = normalizedHtml(<SiteFooter content={footer[lang]} currentPath={path} homeHref={header[lang].homeHref} />, boldBuilderNormalization);
    expect(actual).toBe(normalizedHtml(<legacy.SiteFooter />, boldBuilderNormalization));
  });
});

// Kyrgyz: compared with a regular Kyrgyz page. The imported Kyrgyz home page is not a reference here:
// the local WordPress renders a different page as the Kyrgyz front page, with a Russian footer menu.
const kyAbout = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../../content/pages/ky/биз-жөнүндө.json'), 'utf8'));
const kyAboutImages = imagesBefore(kyAbout.content, new Date(), published).count;

describe('footer ky on an inner page', () => {
  it('matches WordPress markup', () => {
    const wp = fs
      .readFileSync(path.resolve(import.meta.dirname, '../../test/fixtures/footer/ky-biz-zhonundo.html'), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '');
    const url = '/%d0%b1%d0%b8%d0%b7-%d0%b6%d3%a9%d0%bd%d2%af%d0%bd%d0%b4%d3%a9/';
    const actual = normalizedHtml(<SiteFooter content={footer.ky} currentPath={url} homeHref={header.ky.homeHref} imagesBefore={kyAboutImages} />, boldBuilderNormalization);
    expect(actual).toBe(normalizeHtml(wp, boldBuilderNormalization));
  });

  it('only differs from the imported home page footer in the bottom menu', () => {
    const strip = (html: string) => html.replace(/<footer[\s\S]*<\/footer>/, '');
    const actual = normalizedHtml(<SiteFooter content={footer.ky} currentPath="/" homeHref={header.ky.homeHref} />, boldBuilderNormalization);
    expect(strip(actual)).toBe(strip(normalizedHtml(<kyHome.SiteFooter />, boldBuilderNormalization)));
  });
});

// Posts, post lists and projects are not Bold Builder pages: WordPress runs the footer through wpautop.
describe('footer on a news post (wpautop variant)', () => {
  it('matches WordPress markup', async () => {
    const { loadPost, contentImageCount } = await import('@/content/posts/load');
    const post = loadPost(6683)!;
    const wp = fs
      .readFileSync(path.resolve(import.meta.dirname, '../../test/fixtures/footer/ru-post-6683.html'), 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '');
    const actual = normalizedHtml(
      <SiteFooter content={footer.ru} currentPath={post.url} homeHref={header.ru.homeHref} imagesBefore={contentImageCount(post)} autop />,
      boldBuilderNormalization,
    );
    expect(actual).toBe(normalizeHtml(wp, boldBuilderNormalization));
  });
});

describe('footer markup details the theme depends on', () => {
  const html = normalizedHtml(<SiteFooter content={footer.ru} currentPath="/ru/home/" homeHref="/ru/home/" />);

  it('mobile-only rows have no data-bb-version, so they stay hidden above 1400px', () => {
    const mobileRows = html.match(/<div [^>]*class="bt_bb_row[^"]*bt_bb_hidden_lg[^"]*"[^>]*>/g) ?? [];
    expect(mobileRows).toHaveLength(2);
    for (const row of mobileRows) expect(row).not.toContain('data-bb-version');
  });
});
