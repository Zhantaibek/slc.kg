import data from '@/content/feeds.json';

/**
 * WordPress' RSS feeds, exported by scripts/legacy/export-feeds.mjs: the feed links of each page's <head>
 * and the paths of the feeds served without WordPress (bodies: src/lib/feedBodies.ts, src/app/bb-feed).
 */
type FeedLink = { title: string; href: string };
const { links, paths } = data as { links: Record<string, FeedLink[]>; paths: string[] };

/** Path with percent-encoding and case normalised, with a trailing slash (as in src/content/*\/served.ts). */
const key = (p: string) => {
  let s = p.endsWith('/') ? p : `${p}/`;
  try {
    s = decodeURIComponent(s);
  } catch {}
  return s.toLowerCase();
};

const linksByPath = new Map(Object.entries(links).map(([p, l]) => [key(p), l]));
export const feedLinks = (pathname: string): FeedLink[] => linksByPath.get(key(pathname)) ?? [];

export const feedPaths = [...paths].sort();
const idByPath = new Map(feedPaths.map((p, i) => [key(p), i]));
export const feedIds = () => feedPaths.map((_, i) => i);
export const feedId = (pathname: string): number | undefined => idByPath.get(key(pathname));
