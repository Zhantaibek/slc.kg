import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml, type NormalizeOptions } from '@/test/html';
import { adjacentPosts, loadPost, postEntries, postsOf } from '@/content/posts/load';
import { PostHolder } from './Post';

// Every news post against the content holder WordPress rendered (scripts/legacy/export-posts.mjs).
const FIXTURES = path.resolve(import.meta.dirname, '../../test/fixtures/posts');

/** WordPress' snapshot: comments dropped (never rendered), local origin as the public site in share links. */
const wpHolder = (lang: string, id: number) =>
  fs
    .readFileSync(path.join(FIXTURES, lang, `${id}.html`), 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    // The export made URLs root-relative, also inside share links: those carry the public address.
    .replace(/(sharer\.php\?u=|share\.php\?url=|send\?text=)\//g, '$1https://slc.kg/');

const render = (id: number) => {
  const post = loadPost(id)!;
  const { prev, next } = adjacentPosts(post);
  return normalizedHtml(<PostHolder post={post} prev={prev} next={next} posts={postsOf(post.lang)} />, normalization);
};

const entries = postEntries.filter((e) => e.fixture);

// React's server renderer adds <link rel="preload"> for images; hoisted into <head> in a page.
const normalization: NormalizeOptions = {
  ...boldBuilderNormalization,
  dropElement: (attrs) =>
    boldBuilderNormalization.dropElement!(attrs) || (attrs.some((a) => a.name === 'rel' && a.value === 'preload') && attrs.some((a) => a.name === 'as' && a.value === 'image')),
};

describe('news posts', () => {
  it.each(entries)('$lang #$wpId matches WordPress', (e) => {
    const actual = render(e.wpId);
    const expected = normalizeHtml(wpHolder(e.lang, e.wpId), normalization);
    if (process.env.POST_DUMP && actual !== expected) {
      fs.writeFileSync(path.join(process.env.POST_DUMP, `${e.wpId}-a.html`), actual.replace(/></g, '>\n<'));
      fs.writeFileSync(path.join(process.env.POST_DUMP, `${e.wpId}-e.html`), expected.replace(/></g, '>\n<'));
    }
    expect(actual).toBe(expected);
  });
});
