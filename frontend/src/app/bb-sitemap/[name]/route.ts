import { robotsTxt, sitemapNames, sitemapXml } from '@/lib/sitemap';

/**
 * Yoast SEO's sitemaps (/sitemap_index.xml, /page-sitemap.xml, …) and /robots.txt without WordPress behind
 * (LEGACY_ORIGIN=none); src/proxy.ts rewrites them here. Headers as Yoast sends them.
 */
export const dynamicParams = false;
export const generateStaticParams = () => [...sitemapNames(), 'robots'].map((name) => ({ name }));

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://slc.kg';

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (name === 'robots') return new Response(robotsTxt(SITE_URL), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const xml = sitemapXml(name, SITE_URL);
  if (xml === undefined) return new Response('Not Found', { status: 404 });
  return new Response(xml, {
    headers: { 'content-type': 'text/xml; charset=UTF-8', 'x-robots-tag': 'noindex, follow' },
  });
}
