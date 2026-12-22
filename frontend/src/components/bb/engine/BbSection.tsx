import type { BbPage } from '@/content/pages';
import { sectionsOf } from '@/content/pages';
import { renderNodes } from './render';
import { imagesBefore } from './media';
import { published } from './element';
import type { Lang } from '@/content/types';

/**
 * One top-level section of a Bold Builder page, rendered by the engine. Image loading attributes
 * (lazy / fetchpriority) depend on the images earlier on the page, so that state is computed
 * from the preceding sections rather than shared between renders.
 */
export function BbSection({ page, lang, index, now = new Date() }: { page: BbPage; lang: Lang; index: number; now?: Date }) {
  const sections = sectionsOf(page);
  return renderNodes([sections[index]], { lang, now, priority: imagesBefore(sections.slice(0, index), now, published) });
}
