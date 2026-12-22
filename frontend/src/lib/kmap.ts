/**
 * AJAX answers of the Kyrgyzstan map plugin (kyrgyzstan-map-plugin, includes/data.php), computed from
 * the exported data (src/content/kmap.json, scripts/legacy/export-kmap.mjs).
 */
import data from '@/content/kmap.json';

export type KmapData = {
  terms: { id: number; name: string; parent: number }[];
  /** In WP_Query's order (newest first): the sums are floating point, so the order is kept. */
  places: { id: number; title: string; terms: number[]; meta: Record<string, string> }[];
};

const INDUSTRIES = ['agriculture', 'processing', 'transport', 'construction', 'industry', 'energy', 'education', 'healthcare'];
const METRICS = ['leasing_amount', 'equipment_quantity'];

export type Stats = Record<string, Record<string, number>>;

/** PHP floatval(): the leading number of the string, 0 if there is none. */
export function floatval(s: string | undefined): number {
  const m = /^[ \t\n\r\v\f]*([+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?)/.exec(s ?? '');
  return m ? Number(m[1]) : 0;
}

/** The database compares text case-insensitively (utf8mb4 *_ci collation). */
const sameText = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** WordPress' sanitize_text_field() for the request parameters: no tags, no line breaks, single spaces. */
export function sanitizeTextField(s: string | null): string {
  return (s ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/[\r\n\t ]+/g, ' ')
    .trim();
}

/** Places tagged with a term of this name or below it (tax_query by name, include_children). */
function inHierarchy(d: KmapData, name: string) {
  const ids = new Set(d.terms.filter((t) => sameText(t.name, name)).map((t) => t.id));
  for (let grew = true; grew; ) {
    grew = false;
    for (const t of d.terms) if (ids.has(t.parent) && !ids.has(t.id)) ids.add(t.id), (grew = true);
  }
  return d.places.filter((p) => p.terms.some((t) => ids.has(t)));
}

/** kmap_get_stats(): leasing amount and equipment count per industry, summed over the matching places. */
export function kmapStats(level: string, name: string, code: string, d: KmapData = data): Stats {
  const places =
    level === 'region' || level === 'district'
      ? inHierarchy(d, name)
      : level === 'ayyl_aymak'
        ? d.places.filter((p) => p.meta.code !== undefined && sameText(p.meta.code, code)) // meta_query: the key must exist
        : d.places; // 'country', and any other level: no filter
  const stats: Stats = {};
  for (const i of INDUSTRIES) stats[i] = Object.fromEntries(METRICS.map((m) => [m, 0]));
  for (const p of places) for (const i of INDUSTRIES) for (const m of METRICS) stats[i][m] += floatval(p.meta[`${i}_${m}`]);
  return stats;
}

/** kmap_get_ayyl_aymaks_by_district(): the places of a district with their own figures. */
export function kmapPlaces(district: string, d: KmapData = data) {
  return inHierarchy(d, district).map((p) => ({ name: p.title, code: p.meta.code ?? '', stats: kmapStats('ayyl_aymak', p.title, p.meta.code ?? '', d) }));
}
