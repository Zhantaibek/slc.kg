import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LegacyDocument from './LegacyDocument';
import { legacyMetadata } from './metadata';
import { PageContent } from './PageContent';
import { servedPage, type BbPageFull } from '@/content/pages/load';
import { sectionsOf } from '@/content/pages';
import { adjacentPosts, contentImageCount, loadPost, postsOf } from '@/content/posts/load';
import { header, socialLinks } from '@/content/header';
import { footer } from '@/content/footer';
import type { Lang } from '@/content/types';
import { MainHeader, VerticalHeaderTop } from '@/components/site/Header';
import { SiteFooter } from '@/components/site/Footer';
import { BodyTail } from '@/components/site/BodyTail';
import { PostHolder } from '@/components/site/Post';
import { CaseHolder } from '@/components/site/Case';
import { cases } from '@/content/cases/load';
import { POSTS_PER_PAGE, PostListHolder } from '@/components/site/PostList';
import { listBase, listPosts, loadList } from '@/content/lists/load';
import notFoundPages from '@/content/notFound.json';
import { html } from '@/components/bb/engine/html';
import { BbSection } from '@/components/bb/engine/BbSection';
import { imagesBefore } from '@/components/bb/engine/media';
import { published } from '@/components/bb/engine/element';
import type { BbNode } from '@/components/bb/engine/shortcodes.mjs';
import * as kyHome from './generated/ky/home';
import * as ruHome from './generated/ru/home';
import * as enHome from './generated/en/home';

/**
 * Pages and posts served by Next.js. The theme shell (head stylesheets, scripts) is shared with the
 * imported home page of the same language — identical on every page — around the page's own SEO tags,
 * body classes, language links, and the content rendered from data.
 */
const SHELL = { ky: kyHome, ru: ruHome, en: enHome };
/** Legacy scripts replaced by components: the portfolio tiles AJAX loader (see PortfolioTiles) and the
 * leasing calculator script with its WordPress settings (see LeasingCalculatorBehavior). */
const DROPPED_SCRIPTS = new Set(['bt_bb_portfolio_tiles-js', 'glc-leasing-calculator-js-js-extra', 'glc-leasing-calculator-js-js']);
const hasTiles = (nodes: BbNode[]): boolean => nodes.some((n) => typeof n !== 'string' && (n.tag === 'bt_bb_masonry_portfolio_tiles' || hasTiles(n.children ?? [])));

type ShellProps = {
  lang: Lang;
  url: string;
  head: BbPageFull['head'];
  /** Images WordPress counted in the content (decides lazy loading of the footer logos). */
  contentImages: number;
  portfolioTiles?: boolean;
  /** Not a Bold Builder page (post, list, project): WordPress runs the footer through wpautop. */
  autop?: boolean;
  children: ReactNode;
};

function SiteShell({ lang, url, head: h, contentImages, portfolioTiles = false, autop = false, children }: ShellProps) {
  const shell = SHELL[lang];
  return (
    <LegacyDocument
      htmlAttrs={h.htmlAttrs}
      bodyClass={h.bodyClass}
      pageWrapAttrs={h.pageWrapAttrs}
      jsonLd={h.jsonLd}
      scripts={shell.scripts.filter((s) => !s.id || !DROPPED_SCRIPTS.has(s.id))}
      HeadAssets={shell.HeadAssets}
      header={
        <>
          <VerticalHeaderTop content={header[lang]} />
          <MainHeader content={header[lang]} social={socialLinks} currentPath={url} />
        </>
      }
      footer={<SiteFooter content={footer[lang]} currentPath={url} homeHref={header[lang].homeHref} imagesBefore={contentImages} autop={autop} />}
      tail={<BodyTail links={h.langLinks} portfolioTiles={portfolioTiles} />}
    >
      {children}
    </LegacyDocument>
  );
}

/* ---- pages (Bold Builder) ---- */

const loadPage = (id: string) => servedPage(Number(id)) ?? notFound();

export async function bbPageMetadata(id: string): Promise<Metadata> {
  return legacyMetadata(loadPage(id).page.head.meta);
}

export function BbPageLayout({ id, children }: { id: string; children: ReactNode }) {
  const { entry, page } = loadPage(id);
  return (
    <SiteShell
      lang={entry.lang}
      url={page.url}
      head={page.head}
      contentImages={imagesBefore(page.content, new Date(), published).count}
      portfolioTiles={hasTiles(page.content)}
    >
      {children}
    </SiteShell>
  );
}

export function BbPageContent({ id }: { id: string }) {
  const { entry, page } = loadPage(id);
  return (
    <PageContent prefix={page.head.contentPrefix}>
      {sectionsOf(page).map((_, i) => (
        <BbSection key={i} page={page} lang={entry.lang} index={i} />
      ))}
    </PageContent>
  );
}

/* ---- news posts ---- */

const loadServedPost = (id: string) => loadPost(Number(id)) ?? notFound();

export async function postMetadata(id: string): Promise<Metadata> {
  return legacyMetadata(loadServedPost(id).head.meta);
}

export function PostLayout({ id, children }: { id: string; children: ReactNode }) {
  const post = loadServedPost(id);
  return (
    <SiteShell lang={post.lang} url={post.url} head={post.head} contentImages={contentImageCount(post)} autop>
      {children}
    </SiteShell>
  );
}

/** The theme's content wrapper around a post: headline, then article, previous/next and sidebar. */
export function PostContentArea({ id }: { id: string }) {
  const post = loadServedPost(id);
  const { prev, next } = adjacentPosts(post);
  return (
    <div className="btContentWrap btClear">
      {html(post.head.contentPrefix ?? '\n\t\t\t\t')}
      <div className="btContentHolder">
        <PostHolder post={post} prev={prev} next={next} posts={postsOf(post.lang)} />
      </div>
      {'\n'}
    </div>
  );
}

/* ---- news lists (blog index pages, monthly archives, categories, tags) ---- */

const loadServedList = (id: string) => loadList(id) ?? notFound();

export async function listMetadata(id: string): Promise<Metadata> {
  return legacyMetadata(loadServedList(id).head.meta);
}

const listPage = (e: NonNullable<ReturnType<typeof loadList>>) => {
  const posts = listPosts(e);
  return { posts, shown: posts.slice((e.page - 1) * POSTS_PER_PAGE, e.page * POSTS_PER_PAGE) };
};

export function ListLayout({ id, children }: { id: string; children: ReactNode }) {
  const e = loadServedList(id);
  // Excerpts run the_content too: images in the shown posts count before the footer.
  const images = listPage(e).shown.reduce((n, p) => n + contentImageCount(p), 0);
  return (
    <SiteShell lang={e.lang} url={e.url} head={e.head} contentImages={images} autop>
      {children}
    </SiteShell>
  );
}

export function ListContentArea({ id }: { id: string }) {
  const e = loadServedList(id);
  return (
    <div className="btContentWrap btClear">
      {html(e.head.contentPrefix ?? '\n\t\t\t\t')}
      <div className="btContentHolder">
        <PostListHolder
          posts={listPage(e).posts}
          allPosts={postsOf(e.lang)}
          base={listBase(e)}
          page={e.page}
          lang={e.lang}
          currentMonth={e.kind === 'month' ? e.key : undefined}
        />
      </div>
      {'\n'}
    </div>
  );
}

/* ---- completed projects ("portfolio" posts) ---- */

const loadServedCase = (id: string) => cases.load(Number(id)) ?? notFound();

export async function caseMetadata(id: string): Promise<Metadata> {
  return legacyMetadata(loadServedCase(id).head.meta);
}

export function CaseLayout({ id, children }: { id: string; children: ReactNode }) {
  const project = loadServedCase(id);
  return (
    <SiteShell lang={project.lang} url={project.url} head={project.head} contentImages={contentImageCount(project)} autop>
      {children}
    </SiteShell>
  );
}

export function CaseContentArea({ id }: { id: string }) {
  const project = loadServedCase(id);
  const { prev, next } = cases.adjacent(project);
  return (
    <div className="btContentWrap btClear">
      {html(project.head.contentPrefix ?? '\n\t\t\t\t')}
      <div className="btContentHolder">
        <CaseHolder project={project} prev={prev} next={next} />
      </div>
      {'\n'}
    </div>
  );
}

/* ---- page not found (theme template 404.php) ---- */

export const notFoundLangs = Object.keys(notFoundPages) as Lang[];
const loadNotFound = (lang: string) => notFoundPages[lang as Lang] ?? notFound();

export async function notFoundMetadata(lang: string): Promise<Metadata> {
  return legacyMetadata(loadNotFound(lang).head.meta);
}

/** The whole 404 page: the theme renders it from its options, so the content area is kept as markup. */
export function NotFoundLayout({ lang, children }: { lang: string; children: ReactNode }) {
  const page = loadNotFound(lang);
  return (
    <SiteShell lang={lang as Lang} url="" head={{ ...page.head, contentPrefix: null }} contentImages={0} autop>
      {html(page.contentArea)}
      {children}
    </SiteShell>
  );
}
