import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml, type NormalizeOptions } from '@/test/html';
import { listBase, listEntries, listPosts } from '@/content/lists/load';
import { postsOf } from '@/content/posts/load';
import { PostListHolder } from './PostList';

// Every news list page (blog index pages, months, categories, tags) against WordPress' snapshot.
const FIXTURES = path.resolve(import.meta.dirname, '../../test/fixtures/lists');

const normalization: NormalizeOptions = {
  ...boldBuilderNormalization,
  dropElement: (attrs) =>
    boldBuilderNormalization.dropElement!(attrs) || (attrs.some((a) => a.name === 'rel' && a.value === 'preload') && attrs.some((a) => a.name === 'as' && a.value === 'image')),
};

describe('news lists', () => {
  it.each(listEntries.filter((e) => e.fixture))('$lang $url matches WordPress', (e) => {
    const actual = normalizedHtml(
      <PostListHolder posts={listPosts(e)} allPosts={postsOf(e.lang)} base={listBase(e)} page={e.page} lang={e.lang} currentMonth={e.kind === 'month' ? e.key : undefined} />,
      normalization,
    );
    const expected = normalizeHtml(fs.readFileSync(path.join(FIXTURES, e.lang, `${e.id}.html`), 'utf8').replace(/<!--[\s\S]*?-->/g, ''), normalization);
    if (process.env.LIST_DUMP && actual !== expected) {
      fs.writeFileSync(path.join(process.env.LIST_DUMP, `${e.id}-a.html`), actual.replace(/></g, '>\n<'));
      fs.writeFileSync(path.join(process.env.LIST_DUMP, `${e.id}-e.html`), expected.replace(/></g, '>\n<'));
    }
    expect(actual).toBe(expected);
  });
});
