import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { isBlockedPath, notFoundRewrite, ownRoute } from './proxy';

describe('isBlockedPath', () => {
  it.each([
    '/wp-content/plugins/some-plugin/shell.php',
    '/wp-content/plugins/some-plugin/abcdefghij.php',
    '/wp-content/uploads/2025/10/shell.PHP',
    '/wp-content/uploads/x.php5',
    '/wp-content/uploads/x.phtml',
    '/wp-content/uploads/x.phar',
    '/wp-content/uploads/x.php/extra',
    '/wp-content/uploads/x%2ephp',
    '/wp-content/uploads/x%252ephp',
    '//wp-content//plugins/x.php',
    '/wp-content/uploads/%E0%A4%A',
  ])('blocks %s', (p) => expect(isBlockedPath(p)).toBe(true));

  it.each([
    '/ru/home/',
    '/wp-admin/admin-ajax.php',
    '/wp-login.php',
    '/wp-content/uploads/2025/10/foo-e1759832613573.png',
    '/wp-content/themes/avantage/style.css',
    '/wp-content/plugins/kyrgyzstan-map-plugin/assets/js/map.js',
    '/wp-content/uploads/photo.php.jpg',
  ])('allows %s', (p) => expect(isBlockedPath(p)).toBe(false));
});

// Without WordPress (LEGACY_ORIGIN=none) every address Next.js does not serve gets the 404 page.
describe('ownRoute', () => {
  it.each(['/', '/ru/home/', '/en/home-english/', '/api/leasing-schedule/', '/bb-404/ru/', '/favicon.ico', '/wp-content/themes/avantage/style.css'])(
    'serves %s itself',
    (p) => expect(ownRoute(p)).toBe(true),
  );
  it.each(['/ru/nope/', '/nope/', '/en/home/', '/ru/home/extra/', '/apis/'])('leaves %s to the 404 page', (p) => expect(ownRoute(p)).toBe(false));
});

describe('notFoundRewrite', () => {
  it.each([
    ['/ru/nope/', '/bb-404/ru/'],
    ['/en/a/b/', '/bb-404/en/'],
    ['/nope/', '/bb-404/ky/'],
  ])('%s → %s with status 404', (p, target) => {
    const res = notFoundRewrite(new NextRequest(`http://localhost${p}`));
    expect(res.status).toBe(404);
    expect(new URL(res.headers.get('x-middleware-rewrite')!).pathname).toBe(target);
  });
});
