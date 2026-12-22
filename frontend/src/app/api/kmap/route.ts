import { kmapPlaces, kmapStats, sanitizeTextField } from '@/lib/kmap';

/**
 * The Kyrgyzstan map's AJAX actions (kmap_get_stats, kmap_get_ayyl_aymaks), answered from the exported
 * data. Without WordPress behind, src/proxy.ts rewrites /wp-admin/admin-ajax.php?action=kmap_… here.
 */
export function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const p = (k: string) => sanitizeTextField(q.get(k));
  switch (q.get('action')) {
    case 'kmap_get_stats':
      return Response.json(kmapStats(p('level'), p('name'), p('code')));
    case 'kmap_get_ayyl_aymaks':
      return Response.json(kmapPlaces(p('district')));
    default:
      // admin-ajax.php's answer to an unknown action.
      return new Response('0', { status: 400, headers: { 'content-type': 'text/html; charset=UTF-8' } });
  }
}
