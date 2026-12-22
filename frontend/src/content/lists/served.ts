// News list pages Next.js serves itself (src/app/(bb)/bb-list). Each is checked against its WordPress
// snapshot by src/components/site/PostList.test.tsx; other list URLs (e.g. year archives) still go to WordPress.
import manifest from './manifest.json';

type Entry = { id: string; url: string; fixture: boolean };

export const servedLists = (): Entry[] => (manifest as Entry[]).filter((e) => e.fixture);

const key = (p: string) => {
  try {
    return decodeURIComponent(p).toLowerCase();
  } catch {
    return p.toLowerCase();
  }
};
const byPath = new Map(servedLists().map((e) => [key(e.url), e.id]));
export const servedListId = (pathname: string): string | undefined => byPath.get(key(pathname.endsWith('/') ? pathname : `${pathname}/`));
