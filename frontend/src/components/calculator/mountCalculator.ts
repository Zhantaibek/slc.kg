/**
 * Behaviour of the leasing calculator, on the markup the plugin rendered (#lc-root): the plugin's
 * calculator.js, ported to TypeScript, with the maths from src/lib/leasing.ts and the schedule
 * download served by Next.js (/api/leasing-schedule/) instead of WordPress' admin-ajax.
 * Returns a function that removes the listeners.
 */
import { buildSchedule, clamp, formatMoney, formatNumber, parseNumber, type LeasingParams } from '@/lib/leasing';

export function mountCalculator(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const $$ = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

  const lang = root.dataset.lang || 'ru';
  let I18N: Record<string, string> = {};
  try {
    I18N = JSON.parse(root.dataset.i18n || '{}');
  } catch {
    I18N = {};
  }
  const LOCALE = I18N.locale || (lang === 'en' ? 'en-US' : lang === 'ky' ? 'ky-KG' : 'ru-RU');
  const CURRENCY = I18N.currency || (lang === 'en' ? 'KGS' : 'сом');
  const money = (n: number) => formatMoney(n, LOCALE, CURRENCY);
  const num = (n: number) => formatNumber(n, LOCALE);
  const show = (el: HTMLElement) => el.classList.remove('lc-hidden');
  const hide = (el: HTMLElement) => el.classList.add('lc-hidden');

  const costInput = $<HTMLInputElement>('#lc-cost');
  const dpAmount = $<HTMLInputElement>('#lc-dp-amount');
  const dpPercent = $<HTMLInputElement>('#lc-dp-percent');
  const rateInput = $<HTMLInputElement>('#lc-rate');
  const termInput = $<HTMLInputElement>('#lc-term');
  const freqSelect = $<HTMLSelectElement>('#lc-frequency');
  const placeholder = $('#lc-placeholder');
  const resultsBox = $('#lc-results');
  const loanAmountEl = $('#lc-loan-amount');
  const paymentTitle = $('#lc-payment-title');
  const payMaxEl = $('#lc-pay-max');
  const payMinEl = $('#lc-pay-min');
  const payFixedEl = $('#lc-pay-fixed');
  const totalEl = $('#lc-total');
  const diffOnly = $$('.lc-diff-only');
  const annuityOnly = $$('.lc-annuity-only');
  const openBtn = $('#lc-open-schedule');
  const modal = $('#lc-modal');
  const modalClose = $('#lc-modal-close');
  const thead = $('#lc-thead');
  const tbody = $('#lc-tbody');
  const tfoot = $('#lc-tfoot');
  const exportBtn = $('#lc-export');
  const toast = $('#lc-toast');
  const badge = $('#lc-mode-badge');

  let mode: 'diff' | 'annuity' = 'diff';
  let hasAutoDP = true;

  function syncCostFromInput() {
    const v = clamp(parseNumber(costInput.value), 500000, 500000000);
    costInput.value = num(v);
    if (hasAutoDP && v > 0) {
      const p = 10;
      dpPercent.value = String(p);
      dpAmount.value = num((v * p) / 100);
      hasAutoDP = false;
    } else {
      const p = clamp(parseNumber(dpPercent.value), 0, 90);
      dpAmount.value = num((v * p) / 100);
    }
    recalc();
  }
  function syncDPFromAmount() {
    const cost = parseNumber(costInput.value);
    const a = clamp(parseNumber(dpAmount.value), 0, cost * 0.9);
    dpAmount.value = num(a);
    const p = cost > 0 ? clamp((a / cost) * 100, 0, 90) : 0;
    dpPercent.value = (Math.round(p * 100) / 100).toString();
    hasAutoDP = false;
    recalc();
  }
  function syncDPFromPercent() {
    const cost = parseNumber(costInput.value);
    const p = clamp(parseNumber(dpPercent.value), 0, 90);
    dpPercent.value = p.toString();
    dpAmount.value = num((cost * p) / 100);
    hasAutoDP = false;
    recalc();
  }
  function syncRateFromInput() {
    rateInput.value = String(clamp(parseNumber(rateInput.value), 0, 20));
    recalc();
  }
  function syncTermFromInput() {
    termInput.value = String(Math.round(clamp(parseNumber(termInput.value), 1, 360)));
    recalc();
  }

  // Hidden switch to annuity payments: Ctrl + Alt + L.
  function onSecretToggle(e: KeyboardEvent) {
    if (!(e.ctrlKey && e.altKey && (e.key === 'l' || e.key === 'L'))) return;
    mode = mode === 'diff' ? 'annuity' : 'diff';
    root.dataset.mode = mode;
    badge.textContent =
      'Режим: ' +
      (mode === 'diff' ? I18N.modeDiffBadge || 'Дифференциальный' : lang === 'en' ? 'Mode: Annuity' : lang === 'ky' ? 'Режим: Аннуитеттик' : 'Режим: Аннуитетный');
    toast.textContent = mode === 'diff' ? I18N.switchToastDiff || 'Дифференциальный режим активирован' : I18N.switchToastAnnuity || 'Аннуитетный режим активирован';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1700);
    recalc();
  }

  function getParams(): LeasingParams {
    return {
      cost: parseNumber(costInput.value),
      dpAmount: parseNumber(dpAmount.value),
      rateAnnual: parseNumber(rateInput.value),
      termMonths: parseNumber(termInput.value),
      frequency: freqSelect.value,
      mode,
    };
  }

  function recalc() {
    const p = getParams();
    if (p.cost <= 0) {
      show(placeholder);
      hide(resultsBox);
      return;
    }
    hide(placeholder);
    show(resultsBox);
    paymentTitle.textContent = p.frequency === 'quarterly' ? I18N.thPayQ || 'Квартальный платёж' : I18N.thPayM || 'Ежемесячный платёж';
    const { rows, loan } = buildSchedule(p);
    loanAmountEl.textContent = money(loan);
    if (rows.length === 0) {
      for (const el of [payMaxEl, payMinEl, payFixedEl, totalEl]) el.textContent = '—';
      return;
    }
    if (p.mode === 'diff') {
      diffOnly.forEach(show);
      annuityOnly.forEach(hide);
      const payments = rows.map((r) => r.payment);
      payMaxEl.textContent = money(Math.max(...payments));
      payMinEl.textContent = money(Math.min(...payments));
    } else {
      diffOnly.forEach(hide);
      annuityOnly.forEach(show);
      payFixedEl.textContent = money(rows[0].payment);
    }
    totalEl.textContent = money(rows.reduce((s, r) => s + r.payment, 0));
  }

  const cell = (text: string, attrs = '') => `<td${attrs}>${text}</td>`;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

  function openSchedule() {
    const p = getParams();
    const { rows } = buildSchedule(p);
    const periodTitle = p.frequency === 'quarterly' ? I18N.thPeriodQ || 'Квартал' : I18N.thPeriodM || 'Месяц';
    const payTitle = p.frequency === 'quarterly' ? I18N.thPayQ || 'Квартальный платёж' : I18N.thPayM || 'Ежемесячный платёж';
    // Same markup the plugin script wrote (texts come from our own data, escaped anyway).
    thead.innerHTML = `
      <tr>
        <th>${esc(periodTitle)}</th>
        <th>${esc(I18N.thBalance || 'Остаток основного долга')}</th>
        <th>${esc(I18N.thPrincipal || 'Погашение основного долга')}</th>
        <th>${esc(I18N.thInterest || 'Погашение процентов')}</th>
        <th>${esc(payTitle)}</th>
      </tr>
    `;
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        ${cell(String(r.period), ' style="text-align:center"')}
        ${cell(num(r.balance))}
        ${cell(num(r.principal))}
        ${cell(num(r.interest))}
        ${cell(num(r.payment), ' class="payment-cell"')}
      </tr>
    `,
      )
      .join('');
    const sum = (k: 'principal' | 'interest' | 'payment') => rows.reduce((s, r) => s + r[k], 0);
    tfoot.innerHTML = `
      <tr>
        <td style="text-align:center"><strong>${esc(I18N.tfootTotal || 'Итого')}</strong></td>
        <td>—</td>
        <td><strong>${num(sum('principal'))}</strong></td>
        <td><strong>${num(sum('interest'))}</strong></td>
        <td class="payment-cell"><strong>${num(sum('payment'))}</strong></td>
      </tr>
    `;
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeSchedule() {
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
  const onModalClick = (e: MouseEvent) => {
    if (e.target === modal) closeSchedule();
  };

  function exportSchedule() {
    const p = getParams();
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/api/leasing-schedule/';
    form.style.display = 'none';
    const fields: Record<string, string> = {
      cost: String(p.cost),
      dpAmount: String(p.dpAmount),
      rate: String(p.rateAnnual),
      term: String(p.termMonths),
      frequency: String(p.frequency),
      mode: String(p.mode),
      lang,
    };
    for (const [name, value] of Object.entries(fields)) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
    setTimeout(() => form.remove(), 1000);
  }

  const listeners: [EventTarget, string, EventListener][] = [
    [costInput, 'change', syncCostFromInput],
    [costInput, 'blur', syncCostFromInput],
    [dpAmount, 'change', syncDPFromAmount],
    [dpAmount, 'blur', syncDPFromAmount],
    [dpPercent, 'change', syncDPFromPercent],
    [dpPercent, 'blur', syncDPFromPercent],
    [rateInput, 'change', syncRateFromInput],
    [rateInput, 'blur', syncRateFromInput],
    [termInput, 'change', syncTermFromInput],
    [termInput, 'blur', syncTermFromInput],
    [freqSelect, 'change', recalc],
    [openBtn, 'click', openSchedule],
    [modalClose, 'click', closeSchedule],
    [modal, 'click', onModalClick as EventListener],
    [exportBtn, 'click', exportSchedule],
    [document, 'keydown', onSecretToggle as EventListener],
  ];
  for (const [t, ev, fn] of listeners) t.addEventListener(ev, fn);
  recalc();
  return () => {
    for (const [t, ev, fn] of listeners) t.removeEventListener(ev, fn);
  };
}
