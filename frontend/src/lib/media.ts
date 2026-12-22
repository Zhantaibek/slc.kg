import fs from 'node:fs';
import path from 'node:path';

/**
 * Media files (/wp-content/uploads/…) served from a directory instead of WordPress, when UPLOADS_DIR
 * is set. Only these file types are served: the uploads folder of the hacked site also holds PHP and
 * HTML files that must never reach a visitor.
 */
export const MEDIA_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  // Elementor's generated stylesheet (uploads/elementor/css/), linked from every page.
  css: 'text/css; charset=utf-8',
};

/**
 * The file for a request path below /wp-content/uploads/ (segments already URL-decoded), or null if
 * it is outside the directory, of a type not served, or missing.
 */
export function mediaFile(root: string, segments: string[]): { file: string; type: string; size: number; mtime: Date } | null {
  if (segments.some((s) => s === '' || s === '.' || s === '..' || s.includes('/') || s.includes('\\') || s.includes('\0'))) return null;
  const base = path.resolve(root);
  const file = path.resolve(base, ...segments);
  if (!file.startsWith(base + path.sep)) return null;
  const type = MEDIA_TYPES[path.extname(file).slice(1).toLowerCase()];
  if (!type) return null;
  try {
    const st = fs.statSync(file);
    return st.isFile() ? { file, type, size: st.size, mtime: st.mtime } : null;
  } catch {
    return null;
  }
}
