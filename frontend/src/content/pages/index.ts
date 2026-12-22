// Page content as Bold Builder shortcode trees, exported from WordPress by
// scripts/legacy/export-bb-pages.mjs. Rendered by src/components/bb/engine.
import type { BbNode } from '@/components/bb/engine/shortcodes.mjs';
import type { Lang } from '../types';
import kyHome from './ky/home.json';
import ruHome from './ru/home.json';
import enHome from './en/home.json';

export type BbPage = { wpId: number; content: BbNode[] };

export const homePage: Record<Lang, BbPage> = {
  ky: kyHome as unknown as BbPage,
  ru: ruHome as unknown as BbPage,
  en: enHome as unknown as BbPage,
};

/** Top-level sections of a page (text between them is whitespace). */
export const sectionsOf = (page: BbPage) => page.content.filter((n) => typeof n !== 'string');
