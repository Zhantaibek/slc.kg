import bodies from '@/content/feedBodies.json';
import { feedPaths } from './feeds';

/** The feed with this id (see src/lib/feeds.ts) with the public site address, or undefined. */
export function feedXml(id: number, site: string): string | undefined {
  const p = feedPaths[id];
  const xml = p === undefined ? undefined : (bodies as Record<string, string>)[p];
  return xml?.replaceAll('{{SITE}}', site);
}
