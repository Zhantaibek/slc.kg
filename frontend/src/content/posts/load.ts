// Server-only: news posts exported by scripts/legacy/export-posts.mjs (src/content/posts/<lang>/<id>.json).
import fs from 'node:fs';
import path from 'node:path';
import type { BbPageFull } from '@/content/pages/load';
import type { Lang } from '@/content/types';
import manifest from './manifest.json';

export type PostTerm = { id: number; slug: string; name: string; count: number };

export type Post = {
  wpId: number;
  lang: Lang;
  url: string;
  /** "YYYY-MM-DD HH:MM:SS", site time. */
  date: string;
  title: string;
  /** Raw post content (HTML without paragraphs; WordPress adds them on output). */
  content: string;
  thumbnail: number | null;
  /** Theme gallery (attachment ids) shown above the text. */
  gallery: number[];
  categories: PostTerm[];
  tags: PostTerm[];
  head: BbPageFull['head'];
};

export type PostEntry = { wpId: number; lang: Lang; url: string; date: string; fixture: boolean };

/** Exported posts of one type (news posts in src/content/posts, projects in src/content/cases). */
export function postStore(dir: 'posts' | 'cases', entries: PostEntry[]) {
  const root = path.join(process.cwd(), 'src', 'content', dir);
  const cache = new Map<number, Post>();
  const load = (id: number): Post | null => {
    const e = entries.find((p) => p.wpId === id);
    if (!e) return null;
    if (!cache.has(id)) cache.set(id, JSON.parse(fs.readFileSync(path.join(root, e.lang, `${id}.json`), 'utf8')));
    return cache.get(id)!;
  };
  /** All of a language, newest first (same order as WordPress: date, then id). */
  const ofLang = (lang: Lang): Post[] => entries.filter((e) => e.lang === lang).map((e) => load(e.wpId)!);
  /**
   * get_adjacent_post(): previous = the next older one of the same language, next = the next newer one
   * (same date: by id).
   */
  const adjacent = (post: Post): { prev: Post | null; next: Post | null } => {
    const list = ofLang(post.lang); // newest first
    const i = list.findIndex((p) => p.wpId === post.wpId);
    return { prev: list[i + 1] ?? null, next: i > 0 ? list[i - 1] : null };
  };
  return { entries, load, ofLang, adjacent };
}

const news = postStore('posts', manifest as PostEntry[]);
export const postEntries = news.entries;
export const loadPost = news.load;
export const postsOf = news.ofLang;
export const adjacentPosts = news.adjacent;

/**
 * Images WordPress counts for lazy loading when it runs the_content on a post (also for excerpts):
 * <img> with width and height and no explicit loading attribute. They decide whether the footer
 * logos further down the page are lazy-loaded.
 */
export const contentImageCount = (p: Post) =>
  [...p.content.matchAll(/<img\b[^>]*>/gi)].filter((m) => /\swidth=/.test(m[0]) && /\sheight=/.test(m[0]) && !/\sloading=/.test(m[0])).length;
