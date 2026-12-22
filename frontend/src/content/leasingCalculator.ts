// Leasing calculator (plugin "leasing-calculator"): texts and the server-rendered markup.
// Extracted once by scripts/legacy/extract-calculator.mjs; edit by hand from now on.
// The markup is kept byte-for-byte (CRLF line ends and indentation, as the PHP template printed it);
// its behaviour is src/components/calculator/LeasingCalculator.tsx, the maths src/lib/leasing.ts.
import type { Lang } from './types';

export const CALCULATOR_TEXTS = {
  "ky": {
    "title": "Онлайн лизинг калькулятору",
    "enterParams": "Лизинг эсептөөнүн параметрлерин киргизиңиз",
    "download": "Графикти жүктөп алуу",
    "scheduleTitle": "Төлөмдөр графиги",
    "switchToastAnnuity": "Аннуитеттик режим иштетилди",
    "switchToastDiff": "Дифференциалдык режим иштетилди",
    "cost": "Лизинг объектинин баасы (сом)",
    "costPH": "Мисалы, 2 500 000",
    "dp": "Баштапкы төлөм",
    "dpAmount": "Сумма (сом)",
    "dpPercent": "Пайыз (%)",
    "rate": "Жылдык пайыздык чен (%)",
    "term": "Лизинг мөөнөтү (ай)",
    "freq": "Төлөмдөрдүн жыштыгы",
    "monthly": "Ай сайын",
    "quarterly": "Квартал сайын",
    "loanAmount": "Лизинг суммасы",
    "payMonthly": "Ай сайынкы төлөм",
    "tip": "Башында төлөмдөр чоңураак... Ар бир кийинки төлөм азаят.",
    "max": "Эң жогорку:",
    "min": "Эң төмөн:",
    "fixed": "Төлөм:",
    "total": "Жалпы төлөм суммасы",
    "totalTip": "Жалпы сумма — баштапкы төлөмдү эсепке албаган сумма",
    "showSchedule": "Графикти көрсөтүү",
    "secret": "Жашыруун которгуч: Ctrl + Alt + L",
    "modeDiffBadge": "Режим: Дифференциалдык",
    "close": "Жабуу",
    "thPeriodM": "Ай",
    "thPeriodQ": "Квартал",
    "thBalance": "Негизги карыздын калдыгы",
    "thPrincipal": "Негизгини төлөө",
    "thInterest": "Пайыздарды төлөө",
    "thPayM": "Айлык төлөм",
    "thPayQ": "Кварталдык төлөм",
    "tfootTotal": "Жыйынтык",
    "xlsTitle": "Төлөмдөр графиги",
    "currency": "сом",
    "locale": "ky-KG",
    "exportFile": "График_"
  },
  "en": {
    "title": "Online Leasing Calculator",
    "enterParams": "Please enter parameters to calculate leasing",
    "download": "Download schedule",
    "scheduleTitle": "Payment Schedule",
    "switchToastAnnuity": "Annuity mode enabled",
    "switchToastDiff": "Differential mode enabled",
    "cost": "Asset cost (KGS)",
    "costPH": "e.g., 2,500,000",
    "dp": "Down payment",
    "dpAmount": "Amount (KGS)",
    "dpPercent": "Percent (%)",
    "rate": "Annual interest rate (%)",
    "term": "Lease term (months)",
    "freq": "Payment frequency",
    "monthly": "Monthly",
    "quarterly": "Quarterly",
    "loanAmount": "Lease amount",
    "payMonthly": "Monthly payment",
    "tip": "At the beginning payments are higher... Each next payment decreases.",
    "max": "Maximum:",
    "min": "Minimum:",
    "fixed": "Payment:",
    "total": "Total payable",
    "totalTip": "Total equals the sum of all lease payments excluding the down payment",
    "showSchedule": "Show schedule",
    "secret": "Secret toggle: Ctrl + Alt + L",
    "modeDiffBadge": "Mode: Differential",
    "close": "Close",
    "thPeriodM": "Month",
    "thPeriodQ": "Quarter",
    "thBalance": "Outstanding principal",
    "thPrincipal": "Principal payment",
    "thInterest": "Interest payment",
    "thPayM": "Monthly payment",
    "thPayQ": "Quarterly payment",
    "tfootTotal": "Total",
    "xlsTitle": "Payment Schedule",
    "currency": "KGS",
    "locale": "en-US",
    "exportFile": "Schedule_"
  },
  "ru": {
    "title": "Онлайн лизинговый калькулятор",
    "enterParams": "Пожалуйста, введите параметры для расчёта лизинга",
    "download": "Скачать график",
    "scheduleTitle": "График платежей",
    "switchToastAnnuity": "Аннуитетный режим активирован",
    "switchToastDiff": "Дифференциальный режим активирован",
    "cost": "Стоимость объекта лизинга (сом)",
    "costPH": "Например, 2 500 000",
    "dp": "Первоначальный взнос",
    "dpAmount": "Сумма (сом)",
    "dpPercent": "Процент (%)",
    "rate": "Процентная ставка, годовая (%)",
    "term": "Срок лизинга (мес.)",
    "freq": "Периодичность платежей",
    "monthly": "Ежемесячный",
    "quarterly": "Ежеквартальный",
    "loanAmount": "Сумма лизинга",
    "payMonthly": "Ежемесячный платёж",
    "tip": "В начале срока платежи больше... Каждый следующий платёж уменьшается.",
    "max": "Максимальный:",
    "min": "Минимальный:",
    "fixed": "Платёж:",
    "total": "Общая сумма оплаты",
    "totalTip": "Общая сумма — это сумма всех платежей без учёта первоначального взноса",
    "showSchedule": "Показать график погашения",
    "secret": "Секретное переключение: Ctrl + Alt + L",
    "modeDiffBadge": "Режим: Дифференциальный",
    "close": "Закрыть",
    "thPeriodM": "Месяц",
    "thPeriodQ": "Квартал",
    "thBalance": "Остаток основного долга",
    "thPrincipal": "Погашение основного долга",
    "thInterest": "Погашение процентов",
    "thPayM": "Ежемесячный платёж",
    "thPayQ": "Квартальный платёж",
    "tfootTotal": "Итого",
    "xlsTitle": "График платежей",
    "currency": "сом",
    "locale": "ru-RU",
    "exportFile": "График_"
  }
} as const satisfies Record<Lang, Record<string, string>>;

export type CalculatorTexts = (typeof CALCULATOR_TEXTS)[Lang];

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
/** esc_html / esc_attr */
const escHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);
const escAttr = escHtml;
/** wp_json_encode: non-ASCII as \uXXXX, "/" as "\/". */
const wpJsonEncode = (v: unknown) =>
  JSON.stringify(v)
    .replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
    .replace(/\//g, '\\/');

/** The calculator's HTML as the plugin's shortcode printed it. */
export function calculatorMarkup(lang: Lang): string {
  const t: Record<string, string> = CALCULATOR_TEXTS[lang];
  return `        <div class="lc-wrap" id="lc-root" data-mode="diff" aria-live="polite"\r
             data-lang="${escAttr(lang)}"\r
             data-i18n="${escAttr(wpJsonEncode(t))}">\r
            <div class="lc-title">🔄 ${escHtml(t.title)}</div>\r
\r
            <div class="lc-grid">\r
                <div class="lc-col lc-col-inputs">\r
                    <section class="lc-box">\r
                        <div class="lc-box-title">💵 ${escHtml(t.cost)}</div>\r
                        <div class="lc-field-row">\r
                            <input id="lc-cost" class="lc-input number" type="text" inputmode="numeric"\r
                                   placeholder="${escAttr(t.costPH)}"\r
                                   aria-label="${escAttr(t.cost)}"\r
                                   value="500000">\r
                        </div>\r
                    </section>\r
\r
                    <section class="lc-box">\r
                        <div class="lc-box-title">💰 ${escHtml(t.dp)}</div>\r
                        <div class="lc-grid-2">\r
                            <div>\r
                                <label class="lc-label">${escHtml(t.dpAmount)}</label>\r
                                <input id="lc-dp-amount" class="lc-input number" type="text" inputmode="numeric" placeholder="0"\r
                                       aria-label="${escAttr(t.dpAmount)}"\r
                                       value="50000">\r
                            </div>\r
                            <div>\r
                                <label class="lc-label">${escHtml(t.dpPercent)}</label>\r
                                <input id="lc-dp-percent" class="lc-input number" type="text" inputmode="decimal" placeholder="0"\r
                                       aria-label="${escAttr(t.dpPercent)}"\r
                                       value="10">\r
                            </div>\r
                        </div>\r
                    </section>\r
\r
                    <section class="lc-box">\r
                        <div class="lc-box-title">📈 ${escHtml(t.rate)}</div>\r
                        <div class="lc-field-row">\r
                            <input id="lc-rate" class="lc-input number" type="text" inputmode="decimal" aria-label="${escAttr(t.rate)}" value="11">\r
                        </div>\r
                    </section>\r
\r
                    <section class="lc-box">\r
                        <div class="lc-box-title">📅 ${escHtml(t.term)}</div>\r
                        <div class="lc-field-row">\r
                            <input id="lc-term" class="lc-input number" type="text" inputmode="numeric" aria-label="${escAttr(t.term)}" value="12">\r
                        </div>\r
                    </section>\r
\r
                    <section class="lc-box">\r
                        <div class="lc-box-title">🔄 ${escHtml(t.freq)}</div>\r
                        <select id="lc-frequency" class="lc-select" aria-label="${escAttr(t.freq)}">\r
                            <option value="monthly">${escHtml(t.monthly)}</option>\r
                            <option value="quarterly">${escHtml(t.quarterly)}</option>\r
                        </select>\r
                    </section>\r
                </div>\r
\r
                <div class="lc-col lc-col-results">\r
                    <section class="lc-box" id="lc-placeholder">\r
                        <div class="lc-empty">${escHtml(t.enterParams)}</div>\r
                    </section>\r
\r
                    <section class="lc-box lc-hidden" id="lc-results">\r
                        <div class="lc-row">\r
                            <div class="lc-res-title">${escHtml(t.loanAmount)}</div>\r
                            <div class="lc-res-value" id="lc-loan-amount">—</div>\r
                        </div>\r
\r
                        <div class="lc-row" id="lc-payment-block">\r
                            <div class="lc-res-title">\r
                                <span id="lc-payment-title">${escHtml(t.payMonthly)}</span>\r
                                <span class="lc-tip" title="${escAttr(t.tip)}">ⓘ</span>\r
                            </div>\r
                            <div class="lc-payment-values">\r
                                <div class="lc-pay-pair lc-diff-only">\r
                                    <span class="lc-pay-label">${escHtml(t.max)}</span>\r
                                    <span class="lc-res-value" id="lc-pay-max">—</span>\r
                                </div>\r
                                <div class="lc-pay-pair lc-diff-only">\r
                                    <span class="lc-pay-label">${escHtml(t.min)}</span>\r
                                    <span class="lc-res-value" id="lc-pay-min">—</span>\r
                                </div>\r
                                <div class="lc-pay-pair lc-annuity-only lc-hidden">\r
                                    <span class="lc-pay-label">${escHtml(t.fixed)}</span>\r
                                    <span class="lc-res-value" id="lc-pay-fixed">—</span>\r
                                </div>\r
                            </div>\r
                        </div>\r
\r
                        <div class="lc-row">\r
                            <div class="lc-res-title">\r
                                ${escHtml(t.total)}                                <span class="lc-tip" title="${escAttr(t.totalTip)}">ⓘ</span>\r
                            </div>\r
                            <div class="lc-res-value" id="lc-total">—</div>\r
                        </div>\r
\r
                        <div class="lc-actions">\r
                            <button type="button" class="lc-btn" id="lc-open-schedule">📋 ${escHtml(t.showSchedule)}</button>\r
                        </div>\r
                        <div class="lc-mode-badge" id="lc-mode-badge" title="${escAttr(t.secret)}">${escHtml(t.modeDiffBadge)}</div>\r
                    </section>\r
                </div>\r
            </div>\r
\r
            <div class="lc-modal" id="lc-modal" aria-hidden="true" role="dialog" aria-labelledby="lc-modal-title">\r
                <div class="lc-modal-content">\r
                    <button class="lc-modal-close" id="lc-modal-close" aria-label="${escAttr(t.close)}">×</button>\r
                    <div class="lc-modal-header" id="lc-modal-title">📋 ${escHtml(t.scheduleTitle)}</div>\r
                    <div class="lc-modal-body">\r
                        <div class="lc-table-wrap">\r
                            <table class="lc-table" id="lc-table">\r
                                <thead id="lc-thead"></thead>\r
                                <tbody id="lc-tbody"></tbody>\r
                                <tfoot id="lc-tfoot"></tfoot>\r
                            </table>\r
                        </div>\r
                    </div>\r
                    <div class="lc-modal-footer">\r
                        <button type="button" class="lc-btn ghost" id="lc-export">💾 ${escHtml(t.download)}</button>\r
                    </div>\r
                </div>\r
            </div>\r
\r
            <div class="lc-toast" id="lc-toast" aria-live="assertive"></div>\r
        </div>\r
        `;
}
