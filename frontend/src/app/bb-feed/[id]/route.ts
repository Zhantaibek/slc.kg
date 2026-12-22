import { feedIds } from '@/lib/feeds';
import { feedXml } from '@/lib/feedBodies';

/** WordPress' RSS feeds (/ru/feed/, /category/…/feed/, …) without WordPress behind; src/proxy.ts rewrites them here. */
export const dynamicParams = false;
export const generateStaticParams = () => feedIds().map((id) => ({ id: String(id) }));

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://slc.kg';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const xml = feedXml(Number((await params).id), SITE_URL);
  if (xml === undefined) return new Response('Not Found', { status: 404 });
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=UTF-8' } });
}
