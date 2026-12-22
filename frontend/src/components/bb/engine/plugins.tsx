/**
 * bt_bb_shortcode: a Bold Builder block that runs another plugin's shortcode. The plugins used on
 * the site are rendered here by their rewritten components; others throw UnsupportedError.
 */
import { createElement, type ReactNode } from 'react';
import { atts, Classes, version, type ElementRenderer } from './element';
import { h, html } from './html';
import { parseShortcodes } from './shortcodes.mjs';
import { UnsupportedError } from './errors';
import { calculatorMarkup } from '@/content/leasingCalculator';
import { LeasingCalculatorBehavior } from '@/components/calculator/LeasingCalculator';
import type { Lang } from '@/content/types';
import { supplierTables } from '@/content/suppliers';
import { SuppliersTable } from '@/components/site/SuppliersTable';

const LANGS: Lang[] = ['ru', 'ky', 'en'];

/** Plugin shortcodes -> their output. */
const PLUGINS: Record<string, (atts: Record<string, string>, lang: Lang) => ReactNode[]> = {
  // Leasing calculator: markup as the plugin printed it, behaviour from LeasingCalculatorBehavior.
  leasing_calculator: (a, lang) => calculator(LANGS.includes(a.lang as Lang) ? (a.lang as Lang) : lang),
  leasing_calculator_ru: () => calculator('ru'),
  leasing_calculator_ky: () => calculator('ky'),
  leasing_calculator_en: () => calculator('en'),
  // Supplier registry: one table per language.
  suppliers_table: (a) => {
    const id = parseInt(a.id ?? '0', 10);
    if (!id) return ['Укажите ID таблицы.'];
    const table = supplierTables[id];
    if (!table || table.rows.length === 0) return ['Нет данных.'];
    return [createElement(SuppliersTable, { key: `suppliers-${id}`, table })];
  },
};

function calculator(lang: Lang): ReactNode[] {
  return [html(calculatorMarkup(lang)), createElement(LeasingCalculatorBehavior, { key: 'behavior' })];
}

export const shortcodeBlock: ElementRenderer = (node, ctx) => {
  const a = atts(node, { shortcode_content: '' });
  // The builder stores [ ] " as `{` `}` `` inside the attribute.
  const content = a.shortcode_content.split('`{`').join('[').split('`}`').join(']').split('``').join('"');
  const c = new Classes(['bt_bb_shortcode'], false);
  c.animation(node);
  let inner: ReactNode[];
  if (content === '') inner = [h('div', {}, 'Please insert shortcode.')];
  else {
    inner = parseShortcodes(content).flatMap((n) => {
      if (typeof n === 'string') return [html(n)];
      const plugin = PLUGINS[n.tag];
      if (!plugin) throw new UnsupportedError(`[${n.tag}]`);
      return plugin(n.atts, ctx.lang);
    });
  }
  return h('div', { ...version(node), class: c.toString() }, ...inner);
};
