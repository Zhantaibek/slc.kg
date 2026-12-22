import { buildSchedule, numberFormatPhp } from '@/lib/leasing';
import { CALCULATOR_TEXTS } from '@/content/leasingCalculator';
import type { Lang } from '@/content/types';

/**
 * Payment schedule download of the leasing calculator: the same file the plugin's
 * ajax_export_schedule() produced (an HTML table served as .xls, which Excel opens).
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const field = (k: string) => String(form.get(k) ?? '');
  const lang = (['ru', 'ky', 'en'].includes(field('lang')) ? field('lang') : 'ru') as Lang;
  const t = CALCULATOR_TEXTS[lang];
  const cost = parseFloat(field('cost')) || 0;
  const dpAmount = parseFloat(field('dpAmount')) || 0;
  const rate = parseFloat(field('rate')) || 0;
  const term = parseInt(field('term'), 10) || 0;
  const frequency = field('frequency') || 'monthly';
  const mode = field('mode') || 'diff';

  const loan = Math.max(0, cost - dpAmount);
  if (loan <= 0 || term <= 0) return Response.json({ success: false, data: { message: 'Not enough data' } });

  const { rows } = buildSchedule({ cost, dpAmount, rateAnnual: rate, termMonths: term, frequency, mode });
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[c]!);
  const periodTitle = frequency === 'quarterly' ? t.thPeriodQ : t.thPeriodM;
  const paymentTitle = frequency === 'quarterly' ? t.thPayQ : t.thPayM;
  const sum = (k: 'principal' | 'interest' | 'payment') => rows.reduce((s, r) => s + r[k], 0);

  let html = "<html><head><meta charset='UTF-8'></head><body>";
  html += `<h3>${esc(t.xlsTitle)}</h3>`;
  html += "<table border='1' cellpadding='4' cellspacing='0'>";
  html += `<thead><tr>
            <th>${esc(periodTitle)}</th>
            <th>${esc(t.thBalance)}</th>
            <th>${esc(t.thPrincipal)}</th>
            <th>${esc(t.thInterest)}</th>
            <th>${esc(paymentTitle)}</th>
        </tr></thead><tbody>`;
  for (const r of rows) {
    html += '<tr>';
    html += `<td style='text-align:center'>${Math.trunc(r.period)}</td>`;
    for (const v of [r.balance, r.principal, r.interest, r.payment]) html += `<td>${numberFormatPhp(v)}</td>`;
    html += '</tr>';
  }
  html += "<tr style='font-weight:bold;'>";
  html += `<td style='text-align:center'>${esc(t.tfootTotal)}</td>`;
  html += '<td>—</td>';
  for (const v of [sum('principal'), sum('interest'), sum('payment')]) html += `<td>${numberFormatPhp(v)}</td>`;
  html += '</tr></tbody></table></body></html>';

  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const fname = `${t.exportFile}${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}.xls`;
  return new Response(html, {
    headers: {
      'Content-Type': 'application/vnd.ms-excel; charset=utf-8',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(fname)}"; filename*=UTF-8''${encodeURIComponent(fname)}`,
      Pragma: 'no-cache',
      Expires: '0',
    },
  });
}
