import { describe, expect, it } from 'vitest';
import { feedId, feedIds, feedLinks, feedPaths } from './feeds';
import { feedXml } from './feedBodies';
import { legacyMetadata } from '@/legacy/metadata';

const meta = (canonical: string) => ({ title: 't', description: '', robots: '', canonical, alternates: {}, openGraph: {}, twitter: {} });

describe('RSS feeds', () => {
  it('every page links the site and comments feeds of its language', () => {
    expect(feedLinks('/ru/about-us/').map((l) => l.href)).toEqual(['/ru/feed/', '/ru/comments/feed/']);
    expect(feedLinks('/en/blogs/')[0]).toEqual({ title: 'ОАО ГЛК » Feed', href: '/en/feed/' });
  });

  it('posts and categories add their own feed; encoded and decoded paths match', () => {
    expect(feedLinks('/ru/2026/07/07/6683/').at(-1)?.href).toBe('/ru/2026/07/07/6683/feed/');
    expect(feedLinks('/ru/category/news/').at(-1)?.title).toBe('ОАО ГЛК » Лента рубрики Новости');
    expect(feedLinks('/category/%D0%B6%D0%B0%D0%BD%D1%8B%D0%BB%D1%8B%D0%BA%D1%82%D0%B0%D1%80/')).toEqual(
      feedLinks('/category/жанылыктар/'),
    );
  });

  it('every linked feed is exported, with the public address', () => {
    // WordPress links the comments feeds but answers them with 404 (comments are off), so they are not exported.
    expect(feedId('/ru/comments/feed/')).toBeUndefined();
    for (const links of [feedLinks('/'), feedLinks('/ru/category/news/'), feedLinks('/ru/2026/07/07/6683/')])
      for (const { href } of links.filter((l) => !/^\/(\w\w\/)?comments\//.test(l.href))) {
        const id = feedId(href);
        expect(id, href).toBeDefined();
        const xml = feedXml(id!, 'https://slc.kg')!;
        expect(xml).toMatch(/^<\?xml[\s\S]*<rss/);
        expect(xml).not.toMatch(/\{\{SITE\}\}|localhost/);
      }
    expect(feedIds()).toHaveLength(feedPaths.length);
  });

  it('metadata carries the feed links', () => {
    const types = legacyMetadata(meta('/ru/category/news/')).alternates?.types;
    expect(types?.['application/rss+xml']).toHaveLength(3);
    expect(legacyMetadata(meta('')).alternates?.types).toBeUndefined();
  });
});
