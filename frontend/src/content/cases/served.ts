// Project pages Next.js serves itself (src/app/(bb)/bb-case). Each is checked against its WordPress
// snapshot by src/components/site/Case.test.tsx.
import manifest from './manifest.json';

type Entry = { wpId: number; url: string; fixture: boolean };

export const servedCases = (): Entry[] => (manifest as Entry[]).filter((e) => e.fixture);

const key = (p: string) => {
  try {
    return decodeURIComponent(p).toLowerCase();
  } catch {
    return p.toLowerCase();
  }
};
const byPath = new Map(servedCases().map((e) => [key(e.url), e.wpId]));
export const servedCaseId = (pathname: string): number | undefined => byPath.get(key(pathname.endsWith('/') ? pathname : `${pathname}/`));
