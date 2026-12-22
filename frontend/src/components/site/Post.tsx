/**
 * A news post as the Avantage theme renders it (single.php -> views/post/single/standard.php,
 * views/prev_next.php, sidebar.php with the search, archives and tag cloud widgets).
 * Whitespace between elements is WordPress' own (the theme uses inline-block layouts).
 */
import type { CSSProperties } from 'react';
import type { Lang } from '@/content/types';
import type { Post } from '@/content/posts/load';
import { html } from '@/components/bb/engine/html';
import { TYPOGRAPHY, wpautop, wptexturize } from '@/components/bb/engine/formatting';
import { attachment, imageSrc } from '@/components/bb/engine/media';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://slc.kg';

/** Theme strings as WordPress translates them per language (the Kyrgyz site has gaps). */
const TEXT: Record<Lang, { prev: string; next: string; search: string; searchPlaceholder: string; archives: string; tags: string; home: string }> = {
  ru: { prev: 'Назад', next: 'Следующий', search: 'Поиск', searchPlaceholder: 'Поиск...', archives: 'Архивы', tags: 'Теги', home: '/ru/' },
  ky: { prev: 'Мурунку', next: 'Кийинки', search: 'Search', searchPlaceholder: 'Издөө…', archives: 'Архивдер', tags: 'Тегдер', home: '/' },
  en: { prev: 'previous', next: 'next', search: 'Search', searchPlaceholder: 'Looking for...', archives: 'Archives', tags: 'Tags', home: '/en/' },
};
/** wp_get_archives month names (WordPress has no Kyrgyz translation: Russian is used). */
const MONTHS: Record<Lang, string[]> = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  ky: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
/** Permalinks: Kyrgyz (default language) has no prefix. */
const PREFIX: Record<Lang, string> = { ru: '/ru', ky: '', en: '/en' };

/** sanitize_html_class: percent-encoded octets and anything but [A-Za-z0-9_-] removed. */
const htmlClass = (s: string) => s.replace(/%[a-fA-F0-9]{2}/g, '').replace(/[^A-Za-z0-9_-]/g, '');
/** get_post_class(): a term's class falls back to its id when the cleaned slug is numeric or only dashes. */
const termClass = (t: { slug: string; id: number }) => {
  const c = htmlClass(t.slug);
  return /^\d+$/.test(c) || c.replace(/^-+|-+$/g, '') === '' ? String(t.id) : c;
};

/** wp_filter_content_tags: images in the content get decoding="async" (the only change for external images). */
const addImageDecoding = (s: string) => s.replace(/<img\b(?![^>]*\sdecoding=)/gi, '<img decoding="async"');

/**
 * Theme gallery above the text (boldthemes_get_new_media_html: a Bold Builder slider of the images,
 * size boldthemes_large_rectangle).
 */
export function PostMedia({ images }: { images: number[] }) {
  const slick =
    '{ "lazyLoad": "progressive", "cssEase": "ease-out", "speed": "300", "fade": true, "adaptiveHeight": true, "dots": true, ' +
    '"prevArrow": "<button type=\\"button\\" class=\\"slick-prev\\" aria-label=\\"Previous\\" tabindex=\\"0\\" role=\\"button\\"></button>", ' +
    '"nextArrow": "<button type=\\"button\\" class=\\"slick-next\\" aria-label=\\"Next\\" tabindex=\\"0\\" role=\\"button\\"></button>", ' +
    '"autoplay": true, "autoplaySpeed": 3000}';
  return (
    <div className="btArticleMedia">
      <div className="btMediaBox">
        <div className="bt_bb_slider bt_bb_height_auto bt_bb_show_dots_bottom bt_bb_animation_fade animate">
          <div className="slick-slider fade" data-slick={slick}>
            {images.map((id) => {
              const a = attachment(String(id));
              if (!a) return null;
              const alt = a.alt || a.title;
              const src = imageSrc(a, 'full')[0];
              // EWWW wraps the image in <picture> when a .webp copy exists.
              const hasWebp = a.webp.includes(src.slice(src.lastIndexOf('/') + 1));
              /* eslint-disable @next/next/no-img-element */
              const img = <img src={src} alt={alt} title={a.title} data-eio={hasWebp ? 'p' : undefined} />;
              return (
                <div key={id} className="bt_bb_slider_item" data-src-full={src}>
                  {hasWebp ? (
                    <picture>
                      <source srcSet={`${src}.webp`} type="image/webp" />
                      {img}
                    </picture>
                  ) : (
                    img
                  )}
                </div>
              );
              /* eslint-enable @next/next/no-img-element */
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** the_content: wptexturize, wpautop, wrapped by Bold Builder (posts are not built with it). */
export function PostContent({ content, lang }: { content: string; lang: Lang }) {
  return (
    <>
      <div className="bt_bb_wrapper" data-templates-time="">
        {html(addImageDecoding(wpautop(wptexturize(content, TYPOGRAPHY[lang]))))}
      </div>
      <span id="bt_bb_fe_preview_toggler" className="bt_bb_fe_preview_toggler" title="Edit/Preview"></span>
    </>
  );
}

const SHARE = [
  { cls: 'btIcoFacebook', title: 'Share on Facebook', icon: '', url: 'https://www.facebook.com/sharer/sharer.php?u=' },
  { cls: 'btIcoVK', title: 'Share on VK', icon: '', url: 'https://vkontakte.ru/share.php?url=' },
  { cls: 'btIcoWhatsApp', title: 'Share on WhatsApp', icon: '', url: 'https://api.whatsapp.com/send?text=' },
];

/** get_the_tags(): by name. */
const sortedTags = (post: Post) => [...post.tags].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

/** get_post_class( $extra ): the extra classes, then the post's own. */
export function postClasses(post: Post, extra: string[], type: 'post' | 'portfolio' = 'post'): string {
  return [
    ...extra,
    type === 'post' ? `post-${post.wpId} post type-post status-publish format-standard` : `post-${post.wpId} portfolio type-portfolio status-publish`,
    post.thumbnail ? 'has-post-thumbnail' : '',
    'hentry',
    ...post.categories.map((c) => `category-${termClass(c)}`),
    ...sortedTags(post).map((t) => `tag-${termClass(t)}`),
  ]
    .filter(Boolean)
    .join(' ');
}

export function PostArticle({ post }: { post: Post }) {
  const permalink = SITE_URL + post.url;
  const hasMedia = (post.gallery ?? []).some((id) => attachment(String(id)));
  const tags = sortedTags(post);
  const classes = `btPostSingleItemStandard gutter ${postClasses(post, [hasMedia ? '' : 'noPhoto'])}`;
  return (
    <article className={classes}>
      <div className="port">
        <div className="btPostContentHolder">
          {hasMedia && <PostMedia images={post.gallery} />}
          <div className="btArticleContent ">
            <PostContent content={post.content} lang={post.lang} />
          </div>
          <div className="btArticleShareEtc">
            <div className="btTagsColumn">
              {tags.length > 0 && (
                <div className="btTags">
                  <ul>
                    {tags.map((t) => (
                      <li key={t.id}>
                        <a href={`${PREFIX[post.lang]}/tag/${t.slug}/`}>{t.name}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="btShareColumn">
              {SHARE.map((s) => (
                <div key={s.cls} className={`bt_bb_icon ${s.cls} bt_bb_style_filled bt_bb_size_xsmall bt_bb_shape_circle`}>
                  <a href={s.url + permalink} target="_self" title={s.title} data-ico-fa={s.icon} className="bt_bb_icon_holder"></a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function thumbUrl(p: Post): string {
  const a = p.thumbnail ? attachment(String(p.thumbnail)) : undefined;
  return a ? imageSrc(a, 'thumbnail')[0] : '';
}

/** views/prev_next.php (its tabs and blank lines included). */
export function PrevNext({ prev, next, lang }: { prev: Post | null; next: Post | null; lang: Lang }) {
  const t = TEXT[lang];
  const image = (p: Post) => {
    const u = thumbUrl(p);
    return u ? (
      <>
        {'\n\t\t\t\t\t\t\t'}
        <div className="btPrevNextImage" style={{ backgroundImage: `url('${u}')` } as CSSProperties}></div>
      </>
    ) : null;
  };
  return (
    <section className="gutter btPrevNextNav">
      {'\n'}
      <div className="port">
        {'\n'}
        <div className="btPrevNextNav">
          {/* PHP drops the newline after each "?>", so the whitespace depends on the branch taken. */}
          {prev ? '\n\n\t\t' : '\n\t\t'}
          {prev ? (
            <a href={prev.url} className="btPrevNext btPrev">
              {image(prev)}
              {'\n\t\t\t\n\t\t\t'}
              <div className="btPrevNextItem">
                {'\n\t\t\t\t'}
                <div className="btPrevNextDir">{t.prev}</div>
                {'\n\t\t\t\t'}
                <div className="btPrevNextTitle">{prev.title}</div>
                {'\n\t\t\t'}
              </div>
              {'\n\t\t'}
            </a>
          ) : (
            <span className="btPrevNext btPrev"></span>
          )}
          {next ? '\n\t \n\t\t' : '\n\t \t\t'}
          {next ? (
            <a href={next.url} className="btPrevNext btNext">
              {image(next)}
              {'\n\t\t\t\t\t\t'}
              <div className="btPrevNextItem">
                {'\n\t\t\t\t'}
                <div className="btPrevNextDir">{t.next}</div>
                {'\n\t\t\t\t'}
                <div className="btPrevNextTitle">{next.title}</div>
                {'\n\t\t\t'}
              </div>
              {'\n\t\t'}
            </a>
          ) : (
            <span className="btPrevNext btNext"></span>
          )}
          {next ? '\n\t\t\n\t' : '\n\t'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </section>
  );
}

/** Sidebar: search, monthly archives with counts, tag cloud — computed from the language's posts. */
export function PostSidebar({ posts, lang, currentMonth }: { posts: Post[]; lang: Lang; /** "YYYY-MM" on a monthly archive page (marked aria-current). */ currentMonth?: string }) {
  const t = TEXT[lang];
  // wp_get_archives( monthly, show_post_count ): newest month first.
  const months = new Map<string, number>();
  for (const p of posts) months.set(p.date.slice(0, 7), (months.get(p.date.slice(0, 7)) ?? 0) + 1);
  // wp_tag_cloud: tags of this language's posts, by name; 8–22pt by count.
  const tagCount = new Map<number, { tag: Post['tags'][number]; n: number }>();
  for (const p of posts) for (const tag of p.tags) tagCount.set(tag.id, { tag, n: (tagCount.get(tag.id)?.n ?? 0) + 1 });
  const tags = [...tagCount.values()].sort((a, b) => a.tag.name.localeCompare(b.tag.name, undefined, { numeric: true, sensitivity: 'base' }));
  const counts = tags.map((x) => x.tag.count);
  const min = Math.min(...counts);
  const spread = Math.max(...counts) - min || 1;
  const size = (c: number) => `${String(8 + ((c - min) * (22 - 8)) / spread).replace(',', '.')}pt`;

  return (
    <aside className="btSidebar">
      <div className="btBox widget_search">
        <div className="btSearch">
          <div className="bt_bb_icon" data-bt-override-class="null">
            <a href="#" target="_self" title={t.search} data-ico-fa={''} className="bt_bb_icon_holder"></a>
          </div>
          {'\n\t\t'}
          <div className="btSearchInner gutter" role="search">
            {'\n\t\t\t'}
            <div className="btSearchInnerContent port">
              {'\n\t\t\t\t'}
              <form action={t.home} method="get">
                <input type="text" name="s" placeholder={t.searchPlaceholder} className="untouched" />
                {'\n\t\t\t\t'}
                <button type="submit" data-icon={''} aria-label={t.search}></button>
                {'\n\t\t\t\t'}
              </form>
              {'\n\t\t\t\t'}
              <div className="btSearchInnerClose">
                <div className="bt_bb_icon" data-bt-override-class="null">
                  <a href="#" target="_self" title="Close" data-ico-fa={''} className="bt_bb_icon_holder"></a>
                </div>
              </div>
              {'\n\t\t\t'}
            </div>
            {'\n\t\t'}
          </div>
        </div>
      </div>
      <div className="btBox widget_archive">
        <h4>
          <span>{t.archives}</span>
        </h4>
        {'\n\t\t\t'}
        <ul>
          {'\n\t\t\t\t\t'}
          {[...months].map(([ym, n], i) => [
            i > 0 ? '\n\t' : null,
            <li key={ym}>
              <a href={`${PREFIX[lang]}/${ym.slice(0, 4)}/${ym.slice(5, 7)}/`} aria-current={ym === currentMonth ? 'page' : undefined}>
                {MONTHS[lang][Number(ym.slice(5, 7)) - 1]} {ym.slice(0, 4)}
              </a>
              {' '}({n})
            </li>,
          ])}
          {'\n\t\t\t'}
        </ul>
        {'\n\n\t\t\t'}
      </div>
      {tags.length > 0 && (
        <div className="btBox widget_tag_cloud">
          <h4>
            <span>{t.tags}</span>
          </h4>
          <div className="tagcloud">
            {tags.map(({ tag }, i) => [
              i > 0 ? '\n' : null,
              <a
                key={tag.id}
                href={`${PREFIX[lang]}/tag/${tag.slug}/`}
                className={`tag-cloud-link tag-link-${tag.id} tag-link-position-${i + 1}`}
                style={{ fontSize: size(tag.count) }}
                aria-label={`${tag.name} (${itemCount(tag.count, lang)})`}
              >
                {tag.name}
              </a>,
            ])}
          </div>
          {'\n'}
        </div>
      )}
    </aside>
  );
}

/** "%s item" with WordPress' plural forms. */
function itemCount(n: number, lang: Lang): string {
  if (lang === 'en') return `${n} ${n === 1 ? 'item' : 'items'}`;
  const m10 = n % 10;
  const m100 = n % 100;
  const form = m10 === 1 && m100 !== 11 ? 'элемент' : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? 'элемента' : 'элементов';
  return `${n} ${form}`;
}

/** Everything inside the theme's content holder on a post page. */
export function PostHolder({ post, prev, next, posts }: { post: Post; prev: Post | null; next: Post | null; posts: Post[] }) {
  return (
    <>
      {'\n\t\t\t\n\t\t\t'}
      <div className="btContent">
        {'\n\t\t\t'}
        <PostArticle post={post} />
        <PrevNext prev={prev} next={next} lang={post.lang} />
        {'\t\t'}
      </div>
      {'\n'}
      <PostSidebar posts={posts} lang={post.lang} />
      {' \n\t'}
    </>
  );
}
