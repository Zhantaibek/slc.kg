import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { mediaFile } from './media';
import { mediaRewrite } from '@/proxy';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uploads-'));
fs.mkdirSync(path.join(root, '2025', '10'), { recursive: true });
for (const f of ['2025/10/logo.png', '2025/10/Photo.JPG', '2025/10/doc.pdf', '2025/10/shell.php', '2025/10/page.html', '2025/10/icon.svg']) {
  fs.writeFileSync(path.join(root, f), 'x');
}
fs.mkdirSync(path.join(root, 'dir.png'));
fs.writeFileSync(path.join(os.tmpdir(), 'outside.png'), 'x');
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

describe('mediaFile', () => {
  it.each([
    [['2025', '10', 'logo.png'], 'image/png'],
    [['2025', '10', 'Photo.JPG'], 'image/jpeg'],
    [['2025', '10', 'doc.pdf'], 'application/pdf'],
    [['2025', '10', 'icon.svg'], 'image/svg+xml'],
  ])('serves %j as %s', (segments, type) => expect(mediaFile(root, segments)?.type).toBe(type));

  it.each([
    [['2025', '10', 'shell.php']],
    [['2025', '10', 'page.html']],
    [['2025', '10', 'missing.png']],
    [['dir.png']],
    [['..', 'outside.png']],
    [['2025', '..', '..', 'outside.png']],
    [['2025/../../outside.png']],
    [['2025\\..\\..\\outside.png']],
    [['', 'outside.png']],
  ])('refuses %j', (segments) => expect(mediaFile(root, segments)).toBeNull());
});

describe('mediaRewrite', () => {
  const req = (p: string) => new NextRequest(`http://localhost${p}`);

  it('rewrites uploads to the media route when UPLOADS_DIR is set', () => {
    const res = mediaRewrite(req('/wp-content/uploads/elementor/css/post-6023.css?ver=1'), '/srv/uploads');
    expect(new URL(res!.headers.get('x-middleware-rewrite')!).pathname + new URL(res!.headers.get('x-middleware-rewrite')!).search).toBe(
      '/bb-media/elementor/css/post-6023.css?ver=1',
    );
  });

  it('leaves uploads to WordPress without UPLOADS_DIR, and other paths alone', () => {
    expect(mediaRewrite(req('/wp-content/uploads/a.png'), undefined)).toBeNull();
    expect(mediaRewrite(req('/wp-content/themes/a.png'), '/srv/uploads')).toBeNull();
  });
});
