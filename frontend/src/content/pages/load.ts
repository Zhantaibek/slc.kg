// Server-only (reads the exported JSON from disk).
import fs from 'node:fs';
import path from 'node:path';
import type { BbNode } from '@/components/bb/engine/shortcodes.mjs';
import type { LangLink } from '@/components/site/BodyTail';
import type { legacyMetadata } from '@/legacy/metadata';
import { servedPages, type PageEntry } from './served';

/** An exported page with what WordPress put around its content. */
export type BbPageFull = {
  wpId: number;
  url: string;
  content: BbNode[];
  head: {
    /** Theme markup before the content holder (page headline), see PageContent. */
    contentPrefix: string | null;
    meta: Parameters<typeof legacyMetadata>[0];
    jsonLd: string[];
    htmlAttrs: Record<string, string>;
    bodyClass: string;
    pageWrapAttrs: Record<string, string>;
    langLinks: LangLink[];
  };
};

const DIR = path.join(process.cwd(), 'src', 'content', 'pages');

export function servedPage(id: number): { entry: PageEntry; page: BbPageFull } | null {
  const entry = servedPages().find((e) => e.wpId === id);
  if (!entry) return null;
  const page = JSON.parse(fs.readFileSync(path.join(DIR, entry.lang, `${entry.name}.json`), 'utf8')) as BbPageFull;
  return { entry, page };
}
