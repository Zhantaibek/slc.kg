/**
 * Leasing calculator maths, ported from the plugin's assets/js/calculator.js without the DOM.
 * The operations are kept in the same order, so the results are the same floating-point numbers
 * (leasing.test.ts runs the original functions side by side).
 */

export type Frequency = 'monthly' | 'quarterly';
export type Mode = 'diff' | 'annuity';

export type LeasingParams = {
  cost: number;
  dpAmount: number;
  rateAnnual: number;
  termMonths: number;
  frequency: Frequency | string;
  mode: Mode | string;
};

export type ScheduleRow = { period: number; balance: number; principal: number; interest: number; payment: number };

/** Number typed by a user: spaces, "1 234,5", "1.234,5", "1,234.5", "1,234" (thousands). */
export function parseNumber(val: unknown): number {
  if (typeof val !== 'string') return Number(val) || 0;
  let s = val.trim();
  s = s.replace(/\s+/g, '');
  s = s.replace(/[^\d.,-]/g, '');
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    const decimalSep = lastComma > lastDot ? ',' : '.';
    const thouSep = decimalSep === ',' ? '.' : ',';
    s = s.replace(new RegExp('\\' + thouSep, 'g'), '');
    if (decimalSep === ',') s = s.replace(/,/g, '.');
  } else if (hasComma) {
    if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(/,/g, '.');
  } else if (hasDot) {
    if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  }
  const num = Number(s);
  return isFinite(num) ? num : 0;
}

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Excel PMT (ПЛТ). */
export function PMT(rate: number, nper: number, pv: number, fv = 0, type = 0): number {
  if (rate === 0) return -(pv + fv) / nper;
  const pvif = Math.pow(1 + rate, nper);
  let pmt = (rate / (pvif - 1)) * -(pv * pvif + fv);
  if (type === 1) pmt /= 1 + rate;
  return pmt;
}

/** Payment schedule: differential (default) or annuity, monthly or quarterly (with a short last quarter). */
export function buildSchedule(p: LeasingParams): { rows: ScheduleRow[]; loan: number } {
  const loan = Math.max(0, p.cost - p.dpAmount);
  const rows: ScheduleRow[] = [];
  let balance = loan;
  if (loan === 0 || p.termMonths === 0) return { rows, loan };

  if (p.mode === 'diff') {
    if (p.frequency === 'monthly') {
      const principalPart = loan / p.termMonths;
      for (let i = 1; i <= p.termMonths; i++) {
        const interest = balance * (p.rateAnnual / 100 / 12);
        const payment = principalPart + interest;
        balance = Math.max(0, balance - principalPart);
        rows.push({ period: i, balance, principal: principalPart, interest, payment });
      }
    } else {
      const totalQuarters = Math.floor(p.termMonths / 3);
      const remainderMonths = p.termMonths % 3;
      const principalPartFullQuarter = (loan / p.termMonths) * 3;
      for (let i = 1; i <= totalQuarters; i++) {
        const interest = balance * (p.rateAnnual / 100 / 12) * 3;
        const payment = principalPartFullQuarter + interest;
        balance = Math.max(0, balance - principalPartFullQuarter);
        rows.push({ period: i, balance, principal: principalPartFullQuarter, interest, payment });
      }
      if (remainderMonths > 0) {
        const principalPartRemainder = (loan / p.termMonths) * remainderMonths;
        const interest = balance * (p.rateAnnual / 100 / 12) * remainderMonths;
        const payment = principalPartRemainder + interest;
        balance = Math.max(0, balance - principalPartRemainder);
        rows.push({ period: totalQuarters + 1, balance, principal: principalPartRemainder, interest, payment });
      }
    }
  } else if (p.frequency === 'monthly') {
    const monthlyRate = p.rateAnnual / 100 / 12;
    const payment = -PMT(monthlyRate, p.termMonths, loan);
    for (let i = 1; i <= p.termMonths; i++) {
      const interest = balance * monthlyRate;
      const principal = payment - interest;
      balance = Math.max(0, balance - principal);
      // The last payment absorbs the rounding remainder.
      const adjustedPayment = i === p.termMonths ? principal + interest : payment;
      const adjustedPrincipal = i === p.termMonths ? balance + principal : principal;
      rows.push({ period: i, balance: i === p.termMonths ? 0 : balance, principal: adjustedPrincipal, interest, payment: adjustedPayment });
    }
  } else {
    const totalQuarters = Math.floor(p.termMonths / 3);
    const remainderMonths = p.termMonths % 3;
    if (remainderMonths === 0) {
      const quarterlyRate = (p.rateAnnual / 100 / 12) * 3;
      const payment = -PMT(quarterlyRate, totalQuarters, loan);
      for (let i = 1; i <= totalQuarters; i++) {
        const interest = balance * quarterlyRate;
        const principal = payment - interest;
        balance = Math.max(0, balance - principal);
        const adjustedPayment = i === totalQuarters ? principal + interest : payment;
        const adjustedPrincipal = i === totalQuarters ? balance + principal : principal;
        rows.push({ period: i, balance: i === totalQuarters ? 0 : balance, principal: adjustedPrincipal, interest, payment: adjustedPayment });
      }
    } else {
      // Full quarters, then a short last quarter.
      const fullQuarters = Math.floor(p.termMonths / 3);
      const quarterlyRate = (p.rateAnnual / 100 / 12) * 3;
      if (fullQuarters > 0) {
        const payment = -PMT(quarterlyRate, fullQuarters + 1, loan);
        for (let i = 1; i <= fullQuarters; i++) {
          const interest = balance * quarterlyRate;
          const principal = payment - interest;
          balance = Math.max(0, balance - principal);
          rows.push({ period: i, balance, principal, interest, payment });
        }
      }
      const monthlyRate = p.rateAnnual / 100 / 12;
      const payment = -PMT(monthlyRate * remainderMonths, 1, balance);
      const interest = balance * monthlyRate * remainderMonths;
      const principal = payment - interest;
      rows.push({ period: fullQuarters + 1, balance: 0, principal, interest, payment });
    }
  }
  return { rows, loan };
}

/** Amount rounded to kopecks in the page locale, with the currency ("1 234,5 сом"). */
export function formatMoney(n: number, locale: string, currency: string): string {
  if (!isFinite(n)) return '—';
  return (Math.round(n * 100) / 100).toLocaleString(locale) + ' ' + currency;
}

export function formatNumber(n: number, locale: string): string {
  if (!isFinite(n)) return '0';
  return (Math.round(n * 100) / 100).toLocaleString(locale);
}

/** PHP number_format( $n, 2, ',', ' ' ) — the format of the downloaded schedule. */
export function numberFormatPhp(n: number): string {
  const fixed = (Math.round(Math.abs(n) * 100) / 100).toFixed(2);
  const [int, dec] = fixed.split('.');
  return (n < 0 && Number(fixed) !== 0 ? '-' : '') + int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ',' + dec;
}
