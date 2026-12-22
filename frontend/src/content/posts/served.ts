// News posts Next.js serves itself (src/app/(bb)/bb-post). Each is checked against its WordPress
// snapshot by src/components/site/Post.test.tsx; any other post URL is still proxied to WordPress.
import manifest from './manifest.json';

type Entry = { wpId: number; lang: 'ky' | 'ru' | 'en'; url: string; date: string; fixture: boolean };

/** Posts not served yet (ids), with the reason. */
export const NOT_SERVED: Record<number, string> = {};

export const servedPosts = (): Entry[] => (manifest as Entry[]).filter((e) => !(e.wpId in NOT_SERVED));

const key = (p: string) => {
  try {
    return decodeURIComponent(p).toLowerCase();
  } catch {
    return p.toLowerCase();
  }
};
const byPath = new Map(servedPosts().map((e) => [key(e.url), e.wpId]));
export const servedPostId = (pathname: string): number | undefined => byPath.get(key(pathname.endsWith('/') ? pathname : `${pathname}/`));
