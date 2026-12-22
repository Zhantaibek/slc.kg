import { NextResponse, type NextRequest } from 'next/server';
import { servedPageId } from '@/content/pages/served';
import { servedPostId } from '@/content/posts/served';
import { servedListId } from '@/content/lists/served';
import { servedCaseId } from '@/content/cases/served';
import { sitemapNames } from '@/lib/sitemap';
import { feedId } from '@/lib/feeds';

/**
 * Security filter in front of the WordPress fallback (see next.config.ts).
 *
 * PHP files inside /wp-content/ (themes, plugins, uploads) are never meant to be requested
 * directly by visitors; they are where web shells hide. A backdoor was found in
 * one of the plugins (November 2026), reachable through the fallback proxy.
 * WordPress' own endpoints (/wp-admin/admin-ajax.php, /wp-login.php, …) are not affected.
 */
const BLOCKED = /\/wp-content\/.*\.(php\d*|phtml|phar|pht)(\/|$)/i;

export function isBlockedPath(pathname: string): boolean {
  let path = pathname;
  // Decode repeatedly so %2570hp-style double encoding cannot slip through.
  for (let i = 0; i < 3; i++) {
    try {
      const decoded = decodeURIComponent(path);
      if (decoded === path) break;
      path = decoded;
    } catch {
      return true; // malformed encoding: refuse rather than guess
    }
  }
  return BLOCKED.test(path.replace(/\\/g, '/').replace(/\/{2,}/g, '/'));
}

export function proxy(request: NextRequest) {
  if (isBlockedPath(request.nextUrl.pathname)) {
    return new NextResponse('Not Found', { status: 404, headers: { 'content-type': 'text/plain' } });
  }
  // Media files from UPLOADS_DIR instead of WordPress (only image/document types, see src/lib/media.ts).
  const media = mediaRewrite(request);
  if (media) return media;
  // Pages rendered by the Bold Builder engine: served by Next.js under their WordPress URL.
  const id = servedPageId(request.nextUrl.pathname);
  if (id !== undefined) return NextResponse.rewrite(new URL(`/bb-page/${id}/`, request.url));
  // News posts.
  const postId = servedPostId(request.nextUrl.pathname);
  if (postId !== undefined) return NextResponse.rewrite(new URL(`/bb-post/${postId}/`, request.url));
  // News lists: blog index pages, monthly archives, categories, tags.
  const listId = servedListId(request.nextUrl.pathname);
  if (listId !== undefined) return NextResponse.rewrite(new URL(`/bb-list/${listId}/`, request.url));
  // Completed project pages.
  const caseId = servedCaseId(request.nextUrl.pathname);
  if (caseId !== undefined) return NextResponse.rewrite(new URL(`/bb-case/${caseId}/`, request.url));
  if (process.env.LEGACY_ORIGIN === 'none') {
    // The Kyrgyzstan map's AJAX requests (see src/app/api/kmap).
    if (kmapAjax(request)) return NextResponse.rewrite(new URL(`/api/kmap/${request.nextUrl.search}`, request.url));
    const sitemap = sitemapRoute(request);
    if (sitemap) return sitemap;
    const feed = feedId(request.nextUrl.pathname);
    if (feed !== undefined) return NextResponse.rewrite(new URL(`/bb-feed/${feed}/`, request.url));
    if (!ownRoute(request.nextUrl.pathname)) return notFoundRewrite(request);
  }
  return NextResponse.next();
}

export const kmapAjax = (request: NextRequest) =>
  request.nextUrl.pathname === '/wp-admin/admin-ajax.php' && /^kmap_/.test(request.nextUrl.searchParams.get('action') ?? '');

/** Yoast SEO's sitemaps and robots.txt (src/app/bb-sitemap); /sitemap.xml redirects to the index, as in Yoast. */
export function sitemapRoute(request: NextRequest) {
  const p = request.nextUrl.pathname;
  if (p === '/sitemap.xml') return NextResponse.redirect(new URL('/sitemap_index.xml', request.url), 301);
  if (p === '/robots.txt') return NextResponse.rewrite(new URL('/bb-sitemap/robots/', request.url));
  const name = /^\/([\w-]+)\.xml$/.exec(p)?.[1];
  if (name && sitemapNames().includes(name)) return NextResponse.rewrite(new URL(`/bb-sitemap/${name}/`, request.url));
  return null;
}

const UPLOADS = '/wp-content/uploads/';

export function mediaRewrite(request: NextRequest, uploadsDir = process.env.UPLOADS_DIR) {
  const p = request.nextUrl.pathname;
  if (!uploadsDir || !p.startsWith(UPLOADS)) return null;
  return NextResponse.rewrite(new URL(`/bb-media/${p.slice(UPLOADS.length)}${request.nextUrl.search}`, request.url));
}

/** Addresses Next.js serves itself besides the rewrites above: home pages, API, internal routes, files. */
const OWN_ROUTES = /^\/(?:ru\/home\/|en\/home-english\/|api\/|bb-[\w-]+\/)?$|^\/(?:api|bb-[\w-]+)\/|\.[\w]+$/;

export const ownRoute = (pathname: string) => OWN_ROUTES.test(pathname);

/**
 * Without WordPress behind (LEGACY_ORIGIN=none), any other address gets the theme's 404 page of its
 * language, with status 404.
 */
export function notFoundRewrite(request: NextRequest) {
  const p = request.nextUrl.pathname;
  const lang = p.startsWith('/ru/') ? 'ru' : p.startsWith('/en/') ? 'en' : 'ky';
  return NextResponse.rewrite(new URL(`/bb-404/${lang}/`, request.url), { status: 404 });
}

export const config = {
  // Everything except Next's own assets.
  matcher: '/((?!_next/).*)',
};
