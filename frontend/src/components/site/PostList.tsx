/**
 * News list pages as the Avantage theme renders them (index.php -> views/post/list/standard.php,
 * boldthemes_pagination(), sidebar): blog index, monthly archives, categories, tags.
 */
import type { ReactNode } from 'react';
import type { Lang } from '@/content/types';
import type { Post } from '@/content/posts/load';
import { renderNodes } from '@/components/bb/engine/render';
import { wpautop, wptexturize, TYPOGRAPHY } from '@/components/bb/engine/formatting';
import { postThumbnail } from '@/components/bb/engine/media';
import { PostSidebar, postClasses } from './Post';

/** get_previous/next_posts_link texts ("Newer Posts" / "Older Posts") as translated per language. */
const PAGING: Record<Lang, { newer: string; older: string }> = {
  ru: { newer: 'Новые публикации', older: 'Прошлые публикации' },
  ky: { newer: 'Newer Posts', older: 'Older Posts' },
  en: { newer: 'Newer Posts', older: 'Older Posts' },
};

export const POSTS_PER_PAGE = 10;

/** get_the_excerpt() for a post without a manual excerpt: 55 words of the rendered text, then "...". */
export function autoExcerpt(post: Post): string {
  const rendered = wpautop(wptexturize(post.content, TYPOGRAPHY[post.lang]));
  const text = rendered
    .replace(/<(script|style)[^>]*?>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim();
  const words = text.split(/[\n\r\t ]+/).filter(Boolean);
  return words.length > 55 ? `${words.slice(0, 55).join(' ')}...` : words.join(' ');
}

/** d.m.Y, the theme's date format. */
const postDate = (p: Post) => `${p.date.slice(8, 10)}.${p.date.slice(5, 7)}.${p.date.slice(0, 4)}`;

/** One post card (views/post/list/standard.php). Headline and button are Bold Builder elements. */
export function PostCard({ post }: { post: Post }) {
  const classes = ['btPostListStandard post-card', postClasses(post, ['btArticleListItem', 'animate', 'bt_bb_animation_fade_in', 'bt_bb_animation_move_up', post.thumbnail ? '' : 'btNoMedia'])].join(' ');
  // boldthemes_get_heading_html() / boldthemes_get_button_html() go through these shortcodes.
  const headline = renderNodes(
    [
      {
        tag: 'bt_bb_headline',
        atts: {
          superheadline: '',
          headline: wptexturize(post.title, TYPOGRAPHY[post.lang]),
          subheadline: `<span class="btArticleDate">${postDate(post)}</span>`,
          url: post.url,
          target: '_self',
          html_tag: 'h2',
          size: 'normal',
          dash: 'top',
          supertitle_position: 'outside',
          ignore_fe_editor: 'true',
        },
      },
    ],
    { lang: post.lang },
  );
  const button = renderNodes(
    [{ tag: 'bt_bb_button', atts: { icon: '', text: '', url: post.url, target: '', style: 'filled', size: 'small', width: '', shape: '', color_scheme: '', align: '', icon_position: '', ignore_fe_editor: 'true' } }],
    { lang: post.lang },
  );
  return (
    <article className={classes}>
      <div className="post-card__inner">
        <a className="post-card__thumb" href={post.url}>
          {post.thumbnail ? postThumbnail(post.thumbnail, 'blog-card', 'post-card__img') : null}
        </a>
        <div className="post-card__body">
          <div className="btArticleHeadline">{headline}</div>
          <div className="post-card__excerpt btArticleContent">
            <p>{decodeHtml(autoExcerpt(post))}</p>
          </div>
          <div className="post-card__footer btArticleShareEtc">
            <div className="btReadMoreColumn">{button}</div>
          </div>
        </div>
      </div>
    </article>
  );
}

/** The excerpt is HTML text (texturize leaves entities such as &#171;): decode for React. */
function decodeHtml(s: string): string {
  return s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&(nbsp|amp|lt|gt|quot);/g, (_, e) => ({ nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"' })[e as string]!);
}

/** boldthemes_pagination(): newer (previous page) on the left, older (next page) on the right. */
function Pagination({ base, page, pages, lang }: { base: string; page: number; pages: number; lang: Lang }) {
  if (pages <= 1) return null;
  const href = (p: number) => (p === 1 ? base : `${base}page/${p}/`);
  return (
    <div className="btPagination boldSection gutter ">
      <div className="port">
        {page > 1 && (
          <div className="paging onLeft">
            <p className="pagePrev">
              <a href={href(page - 1)}>{PAGING[lang].newer}</a>
            </p>
          </div>
        )}
        {page < pages && (
          <div className="paging onRight">
            <p className="pageNext">
              <a href={href(page + 1)}>{PAGING[lang].older}</a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Everything inside the theme's content holder on a list page. */
export function PostListHolder({
  posts,
  allPosts,
  base,
  page,
  lang,
  currentMonth,
}: {
  /** The list's posts, newest first (all pages). */
  posts: Post[];
  /** All posts of the language (sidebar). */
  allPosts: Post[];
  /** URL of the list's first page. */
  base: string;
  page: number;
  lang: Lang;
  /** On a monthly archive: its month ("YYYY-MM"). */
  currentMonth?: string;
}): ReactNode {
  const pages = Math.ceil(posts.length / POSTS_PER_PAGE);
  const shown = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  return (
    <>
      {'\n\t\t\t\n\t\t\t'}
      <div className="btContent">
        {'\n\t\t\t'}
        {shown.map((p) => (
          <PostCard key={p.wpId} post={p} />
        ))}
        <Pagination base={base} page={page} pages={pages} lang={lang} />
        {'\t\t'}
      </div>
      {'\n'}
      <PostSidebar posts={allPosts} lang={lang} currentMonth={currentMonth} />
      {' \n\t'}
    </>
  );
}
