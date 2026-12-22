import { describe, expect, it } from 'vitest';
import notFoundPages from '@/content/notFound.json';
import { html } from '@/components/bb/engine/html';
import { boldBuilderNormalization, normalizeHtml, normalizedHtml } from '@/test/html';

// The 404 page's content area is WordPress markup (theme template 404.php); rendering must keep all of it.
describe.each(Object.entries(notFoundPages))('404 page %s', (lang, page) => {
  it('renders the WordPress content area unchanged', () => {
    expect(normalizedHtml(<>{html(page.contentArea)}</>, boldBuilderNormalization)).toBe(normalizeHtml(page.contentArea, boldBuilderNormalization));
  });

  it('is a 404 page of the right language', () => {
    expect(page.head.bodyClass.split(' ')).toContain('error404');
    expect(page.head.htmlAttrs.lang).toBe({ ky: 'kir', ru: 'ru-RU', en: 'en-US' }[lang]);
  });
});
