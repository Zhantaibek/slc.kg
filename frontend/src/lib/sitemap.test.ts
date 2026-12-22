import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { robotsTxt, servedPath, sitemapNames, sitemapXml } from './sitemap';
import { sitemapRoute } from '@/proxy';

const SITE = 'https://slc.kg';
const locs = (xml: string) => [...xml.matchAll(/<url>\s*<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);

describe('sitemaps without WordPress', () => {
  it('lists only addresses Next.js serves', () => {
    for (const name of sitemapNames().filter((n) => n !== 'sitemap_index')) {
      const urls = locs(sitemapXml(name, SITE)!);
      expect(urls.length, name).toBeGreaterThan(0);
      for (const url of urls) expect(servedPath(url.slice(SITE.length)), url).toBe(true);
    }
  });

  it('keeps every news post and drops map plugin pages and the author archive', () => {
    expect(locs(sitemapXml('post-sitemap', SITE)!)).toHaveLength(105);
    expect(sitemapNames()).not.toContain('kmap_ayyl_aymak-sitemap');
    expect(sitemapNames()).not.toContain('author-sitemap');
    expect(sitemapXml('author-sitemap', SITE)).toBeUndefined();
  });

  it('index links exactly the remaining sitemaps, with the public address', () => {
    const index = sitemapXml('sitemap_index', SITE)!;
    const linked = [...index.matchAll(/<loc>https:\/\/slc\.kg\/([\w-]+)\.xml<\/loc>/g)].map((m) => m[1]);
    expect(linked).toEqual(sitemapNames().filter((n) => n !== 'sitemap_index'));
    expect(index).toContain('href="//slc.kg/wp-content/plugins/wordpress-seo/css/main-sitemap.xsl"');
    expect(index).not.toMatch(/\{\{|localhost/);
  });

  it('robots.txt points to the index', () => {
    expect(robotsTxt(SITE)).toContain('Sitemap: https://slc.kg/sitemap_index.xml');
  });

  it('proxy routes', () => {
    const route = (p: string) => sitemapRoute(new NextRequest(`http://x${p}`));
    expect(route('/sitemap_index.xml')?.headers.get('x-middleware-rewrite')).toBe('http://x/bb-sitemap/sitemap_index/');
    expect(route('/robots.txt')?.headers.get('x-middleware-rewrite')).toBe('http://x/bb-sitemap/robots/');
    expect(route('/sitemap.xml')?.headers.get('location')).toBe('http://x/sitemap_index.xml');
    expect(route('/kmap_ayyl_aymak-sitemap.xml')).toBeNull();
    expect(route('/ru/blog/')).toBeNull();
  });
});
