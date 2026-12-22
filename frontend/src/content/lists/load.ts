// Server-only: news list pages (scripts/legacy/export-lists.mjs). Which posts a list shows is computed
// from the posts, so new posts appear without re-exporting.
import type { Lang } from '@/content/types';
import type { BbPageFull } from '@/content/pages/load';
import { postsOf, type Post } from '@/content/posts/load';
import manifest from './manifest.json';

export type ListKind = 'blog' | 'month' | 'category' | 'tag';
export type ListEntry = {
  id: string;
  lang: Lang;
  kind: ListKind;
  /** month "YYYY-MM", category / tag slug; "" for the blog index. */
  key: string;
  page: number;
  url: string;
  fixture: boolean;
  head: BbPageFull['head'];
};

export const listEntries = manifest as unknown as ListEntry[];
export const loadList = (id: string) => listEntries.find((e) => e.id === id) ?? null;

/** The list's posts, newest first (all pages). */
export function listPosts(e: ListEntry): Post[] {
  const all = postsOf(e.lang);
  switch (e.kind) {
    case 'blog':
      return all;
    case 'month':
      return all.filter((p) => p.date.startsWith(e.key));
    case 'category':
      return all.filter((p) => p.categories.some((c) => c.slug === e.key));
    case 'tag':
      return all.filter((p) => p.tags.some((t) => t.slug === e.key));
  }
}

/** URL of the list's first page. */
export const listBase = (e: ListEntry) => e.url.replace(/page\/\d+\/$/, '');
