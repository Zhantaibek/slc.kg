// Server-only: completed projects ("portfolio" posts) exported by
// `node scripts/legacy/export-posts.mjs portfolio` (src/content/cases/<lang>/<id>.json).
import { postStore, type PostEntry } from '@/content/posts/load';
import manifest from './manifest.json';

export const cases = postStore('cases', manifest as PostEntry[]);
