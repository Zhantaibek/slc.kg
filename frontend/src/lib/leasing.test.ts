import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSchedule, parseNumber, PMT, numberFormatPhp, type LeasingParams } from './leasing';

// The original plugin script is the reference: its functions are taken out of the file and run
// next to the port. Results must be identical (same floating-point numbers, not just close).
const original = fs.readFileSync(path.resolve(import.meta.dirname, '../../public/wp-content/plugins/leasing-calculator/assets/js/calculator.js'), 'utf8');

/** Source of `function name(...) {...}` in the original file. */
function fnSource(name: string): string {
  const start = original.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`no function ${name}`);
  let depth = 0;
  for (let i = original.indexOf('{', start); i < original.length; i++) {
    if (original[i] === '{') depth++;
    if (original[i] === '}' && --depth === 0) return original.slice(start, i + 1);
  }
  throw new Error(`unterminated function ${name}`);
}
const ref = new Function(`${fnSource('parseNumber')}\n${fnSource('PMT')}\n${fnSource('buildSchedule')}\nreturn { parseNumber, PMT, buildSchedule };`)() as {
  parseNumber: typeof parseNumber;
  PMT: typeof PMT;
  buildSchedule: typeof buildSchedule;
};

describe('leasing maths = original calculator.js', () => {
  it.each([
    '500000', '500 000', '2 500 000', '1,234', '1,234,567', '1.234.567', '1.234,56', '1,234.56', '12,5', '12.5', '0,75',
    ' 7 ', 'abc', '', '-3', '10%', '1 234 567,89 сом', '3.000', '3.0001',
  ])('parseNumber(%j)', (s) => {
    expect(parseNumber(s)).toBe(ref.parseNumber(s));
  });

  it('PMT', () => {
    for (const rate of [0, 0.005, 0.0091666, 0.0275, 0.05])
      for (const nper of [1, 4, 12, 37, 360]) expect(PMT(rate, nper, 1_000_000)).toBe(ref.PMT(rate, nper, 1_000_000));
  });

  // Every combination of mode, frequency, terms around quarter boundaries and a few amounts/rates.
  const cases: LeasingParams[] = [];
  for (const mode of ['diff', 'annuity'])
    for (const frequency of ['monthly', 'quarterly'])
      for (const termMonths of [1, 2, 3, 4, 5, 11, 12, 13, 24, 25, 59, 60, 120, 360])
        for (const [cost, dpAmount] of [[500_000, 50_000], [2_500_000, 0], [500_000_000, 450_000_000], [1_234_567.89, 123_456.78], [100, 100]])
          for (const rateAnnual of [0, 4.5, 11, 20]) cases.push({ cost, dpAmount, rateAnnual, termMonths, frequency, mode });

  it(`buildSchedule: ${cases.length} parameter sets`, () => {
    for (const p of cases) expect(buildSchedule(p)).toEqual(ref.buildSchedule(p));
  });
});

describe('downloaded schedule number format (PHP number_format(n, 2, ",", " "))', () => {
  it.each([
    [0, '0,00'],
    [5, '5,00'],
    [1234.5, '1 234,50'],
    [1234567.891, '1 234 567,89'],
    [999.995, '1 000,00'],
  ])('%d -> %s', (n, s) => expect(numberFormatPhp(n)).toBe(s));
});
