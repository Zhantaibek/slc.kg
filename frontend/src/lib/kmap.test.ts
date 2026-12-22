import { describe, expect, it } from 'vitest';
import fixture from '@/test/fixtures/kmap/ajax.json';
import { GET } from '@/app/api/kmap/route';
import { floatval } from './kmap';

const answers = fixture as unknown as { params: Record<string, string>; status: number; body: string }[];

// Every answer WordPress gave (scripts/legacy/export-kmap.mjs) must come out the same, as data.
describe('kmap AJAX answers', () => {
  it.each(answers.map((a) => [new URLSearchParams(a.params).toString(), a] as const))('%s', async (_, a) => {
    const res = GET(new Request(`http://localhost/wp-admin/admin-ajax.php?${new URLSearchParams(a.params)}`));
    expect(res.status).toBe(a.status);
    expect(await res.json()).toEqual(JSON.parse(a.body));
  });
});

describe('floatval', () => {
  it.each([
    ['12.5', 12.5],
    [' 3abc', 3],
    ['', 0],
    ['abc', 0],
    ['1e3', 1000],
    ['-.5', -0.5],
  ])('%j → %d', (s, n) => expect(floatval(s)).toBe(n));
});
