(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  const root = document.getElementById('lc-root');
  if (!root) return;

  // ===== i18n =====
  const lang = root.dataset.lang || 'ru';
  let I18N = {};
  try { I18N = JSON.parse(root.dataset.i18n || '{}'); } catch(e) { I18N = {}; }
  const LOCALE = I18N.locale || (lang === 'en' ? 'en-US' : (lang === 'ky' ? 'ky-KG' : 'ru-RU'));
  const CURRENCY_SUFFIX = I18N.currency || (lang === 'en' ? 'KGS' : 'сом');

  // ===== Helpers =====
  function parseNumber(val) {
    if (typeof val !== 'string') return Number(val) || 0;
    let s = val.trim();

    // убрать пробелы и посторонние символы
    s = s.replace(/\s+/g, '');
    s = s.replace(/[^\d.,-]/g, '');

    const hasComma = s.includes(',');
    const hasDot   = s.includes('.');

    if (hasComma && hasDot) {
      const lastComma = s.lastIndexOf(',');
      const lastDot   = s.lastIndexOf('.');
      const decimalSep = lastComma > lastDot ? ',' : '.';
      const thouSep    = decimalSep === ',' ? '.' : ',';
      s = s.replace(new RegExp('\\' + thouSep, 'g'), '');
      if (decimalSep === ',') s = s.replace(/,/g, '.');
    } else if (hasComma) {
      if (/^\d{1,3}(,\d{3})+$/.test(s)) {
        s = s.replace(/,/g, '');
      } else {
        s = s.replace(/,/g, '.');
      }
    } else if (hasDot) {
      if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
        s = s.replace(/\./g, '');
      }
    }

    const num = Number(s);
    return isFinite(num) ? num : 0;
  }

  function formatMoney(n) {
    if (!isFinite(n)) return '—';
    return (Math.round(n * 100) / 100).toLocaleString(LOCALE) + ' ' + CURRENCY_SUFFIX;
  }
  function formatNumber(n) {
    if (!isFinite(n)) return '0';
    return (Math.round(n * 100) / 100).toLocaleString(LOCALE);
  }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function show(el){ el.classList.remove('lc-hidden'); }
  function hide(el){ el.classList.add('lc-hidden'); }
  function setText(el, txt){ el.textContent = txt; }

  // Функция PMT (аналог Excel ПЛТ)
  function PMT(rate, nper, pv, fv = 0, type = 0) {
    if (rate === 0) return -(pv + fv) / nper;
    
    const pvif = Math.pow(1 + rate, nper);
    let pmt = rate / (pvif - 1) * -(pv * pvif + fv);
    
    if (type === 1) {
      pmt /= (1 + rate);
    }
    
    return pmt;
  }

  // Elements
  const costInput   = $('#lc-cost', root);
  const dpAmount    = $('#lc-dp-amount', root);
  const dpPercent   = $('#lc-dp-percent', root);
  const rateInput   = $('#lc-rate', root);
  const termInput   = $('#lc-term', root);
  const freqSelect  = $('#lc-frequency', root);

  const placeholder = $('#lc-placeholder', root);
  const resultsBox  = $('#lc-results', root);

  const loanAmountEl= $('#lc-loan-amount', root);
  const paymentTitle= $('#lc-payment-title', root);
  const payMaxEl    = $('#lc-pay-max', root);
  const payMinEl    = $('#lc-pay-min', root);
  const payFixedEl  = $('#lc-pay-fixed', root);
  const totalEl     = $('#lc-total', root);

  const diffOnly    = $$('.lc-diff-only', root);
  const annuityOnly = $$('.lc-annuity-only', root);

  const openBtn     = $('#lc-open-schedule', root);
  const modal       = $('#lc-modal', root);
  const modalClose  = $('#lc-modal-close', root);
  const thead       = $('#lc-thead', root);
  const tbody       = $('#lc-tbody', root);
  const tfoot       = $('#lc-tfoot', root);
  const exportBtn   = $('#lc-export', root);

  const toast       = $('#lc-toast', root);
  const badge       = $('#lc-mode-badge', root);

  // ===== State =====
  let mode = 'diff';
  let hasAutoDP = true;

  // ===== Sync helpers =====
  function syncCostFromInput() {
    // ИСПРАВЛЕНО: от 500,000 до 500,000,000 (пятьсот миллионов)
    const v = clamp(parseNumber(costInput.value), 500000, 500000000);
    costInput.value = formatNumber(v);
    if (hasAutoDP && v > 0) {
      const p = 10;
      dpPercent.value = String(p);
      const a = v * p / 100;
      dpAmount.value = formatNumber(a);
      hasAutoDP = false;
    } else {
      const p = clamp(parseNumber(dpPercent.value), 0, 90);
      dpAmount.value = formatNumber(v * p / 100);
    }
    recalc();
  }
  function syncDPFromAmount() {
    const cost = parseNumber(costInput.value);
    let a = parseNumber(dpAmount.value);
    a = clamp(a, 0, cost * 0.9);
    dpAmount.value = formatNumber(a);
    const p = cost > 0 ? clamp(a / cost * 100, 0, 90) : 0;
    dpPercent.value = (Math.round(p * 100) / 100).toString();
    hasAutoDP = false;
    recalc();
  }
  function syncDPFromPercent() {
    const cost = parseNumber(costInput.value);
    const p = clamp(parseNumber(dpPercent.value), 0, 90);
    dpPercent.value = p.toString();
    const a = cost * p / 100;
    dpAmount.value = formatNumber(a);
    hasAutoDP = false;
    recalc();
  }
  function syncRateFromInput() {
    const v = clamp(parseNumber(rateInput.value), 0, 20);
    rateInput.value = String(v);
    recalc();
  }
  function syncTermFromInput() {
    const v = clamp(parseNumber(termInput.value), 1, 360);
    termInput.value = String(Math.round(v));
    recalc();
  }
  function updateFreq() { recalc(); }

  // ===== Secret toggle: Ctrl + Alt + L =====
  function onSecretToggle(e) {
    if (e.ctrlKey && e.altKey && (e.key === 'l' || e.key === 'L')) {
      mode = (mode === 'diff') ? 'annuity' : 'diff';
      root.dataset.mode = mode;
      badge.textContent = 'Режим: ' + (mode === 'diff'
        ? (I18N.modeDiffBadge || 'Дифференциальный')
        : (lang==='en' ? 'Mode: Annuity' : (lang==='ky' ? 'Режим: Аннуитеттик' : 'Режим: Аннуитетный'))
      );
      toast.textContent = (mode === 'diff'
        ? (I18N.switchToastDiff  || 'Дифференциальный режим активирован')
        : (I18N.switchToastAnnuity || 'Аннуитетный режим активирован'));
      toast.classList.add('show');
      setTimeout(()=> toast.classList.remove('show'), 1700);
      recalc();
    }
  }

  // ===== Core calculations =====
  function getParams() {
    return {
      cost: parseNumber(costInput.value),
      dpAmount: parseNumber(dpAmount.value),
      dpPercent: parseNumber(dpPercent.value),
      rateAnnual: parseNumber(rateInput.value),
      termMonths: parseNumber(termInput.value),
      frequency: freqSelect.value,
      mode
    };
  }

  function buildSchedule(p) {
    const loan = Math.max(0, p.cost - p.dpAmount);
    let rows = [];
    let balance = loan;
    
    if (loan === 0 || p.termMonths === 0) return { rows, loan };

    if (p.mode === 'diff') {
      // ДИФФЕРЕНЦИАЛЬНЫЕ ПЛАТЕЖИ
      if (p.frequency === 'monthly') {
        // Ежемесячные платежи
        const principalPart = loan / p.termMonths;
        for (let i = 1; i <= p.termMonths; i++) {
          const interest = balance * (p.rateAnnual / 100 / 12);
          const payment = principalPart + interest;
          balance = Math.max(0, balance - principalPart);
          rows.push({ period: i, balance, principal: principalPart, interest, payment });
        }
      } else {
        // Ежеквартальные платежи
        const totalQuarters = Math.floor(p.termMonths / 3);
        const remainderMonths = p.termMonths % 3;
        
        // Полные кварталы
        const principalPartFullQuarter = (loan / p.termMonths) * 3;
        for (let i = 1; i <= totalQuarters; i++) {
          const interest = balance * (p.rateAnnual / 100 / 12) * 3;
          const payment = principalPartFullQuarter + interest;
          balance = Math.max(0, balance - principalPartFullQuarter);
          rows.push({ period: i, balance, principal: principalPartFullQuarter, interest, payment });
        }
        
        // Неполный последний квартал (если есть)
        if (remainderMonths > 0) {
          const principalPartRemainder = (loan / p.termMonths) * remainderMonths;
          const interest = balance * (p.rateAnnual / 100 / 12) * remainderMonths;
          const payment = principalPartRemainder + interest;
          balance = Math.max(0, balance - principalPartRemainder);
          rows.push({ 
            period: totalQuarters + 1, 
            balance, 
            principal: principalPartRemainder, 
            interest, 
            payment 
          });
        }
      }
    } else {
      // АННУИТЕТНЫЕ ПЛАТЕЖИ
      if (p.frequency === 'monthly') {
        // Ежемесячные платежи - функция ПЛТ
        const monthlyRate = p.rateAnnual / 100 / 12;
        const payment = -PMT(monthlyRate, p.termMonths, loan);
        
        for (let i = 1; i <= p.termMonths; i++) {
          const interest = balance * monthlyRate;
          const principal = payment - interest;
          balance = Math.max(0, balance - principal);
          
          // Корректировка последнего платежа
          const adjustedPayment = i === p.termMonths ? principal + interest : payment;
          const adjustedPrincipal = i === p.termMonths ? balance + principal : principal;
          
          rows.push({ 
            period: i, 
            balance: i === p.termMonths ? 0 : balance, 
            principal: adjustedPrincipal, 
            interest, 
            payment: adjustedPayment 
          });
        }
      } else {
        // Ежеквартальные платежи
        const totalQuarters = Math.floor(p.termMonths / 3);
        const remainderMonths = p.termMonths % 3;
        
        if (remainderMonths === 0) {
          // Полные кварталы
          const quarterlyRate = (p.rateAnnual / 100 / 12) * 3;
          const payment = -PMT(quarterlyRate, totalQuarters, loan);
          
          for (let i = 1; i <= totalQuarters; i++) {
            const interest = balance * quarterlyRate;
            const principal = payment - interest;
            balance = Math.max(0, balance - principal);
            
            // Корректировка последнего платежа
            const adjustedPayment = i === totalQuarters ? principal + interest : payment;
            const adjustedPrincipal = i === totalQuarters ? balance + principal : principal;
            
            rows.push({ 
              period: i, 
              balance: i === totalQuarters ? 0 : balance, 
              principal: adjustedPrincipal, 
              interest, 
              payment: adjustedPayment 
            });
          }
        } else {
          // Смешанный случай: полные кварталы + неполный
          const fullQuarters = Math.floor(p.termMonths / 3);
          const quarterlyRate = (p.rateAnnual / 100 / 12) * 3;
          
          // Расчет для полных кварталов
          if (fullQuarters > 0) {
            const payment = -PMT(quarterlyRate, fullQuarters + 1, loan);
            
            for (let i = 1; i <= fullQuarters; i++) {
              const interest = balance * quarterlyRate;
              const principal = payment - interest;
              balance = Math.max(0, balance - principal);
              rows.push({ period: i, balance, principal, interest, payment });
            }
          }
          
          // Неполный последний квартал
          const monthlyRate = p.rateAnnual / 100 / 12;
          const payment = -PMT(monthlyRate * remainderMonths, 1, balance);
          const interest = balance * monthlyRate * remainderMonths;
          const principal = payment - interest;
          
          rows.push({ 
            period: fullQuarters + 1, 
            balance: 0, 
            principal, 
            interest, 
            payment 
          });
        }
      }
    }
    
    return { rows, loan };
  }

  function recalc() {
    const p = getParams();
    if (p.cost <= 0) { show(placeholder); hide(resultsBox); return; }
    hide(placeholder); show(resultsBox);

    const title = (p.frequency === 'quarterly')
      ? (I18N.thPayQ || 'Квартальный платёж')
      : (I18N.thPayM || 'Ежемесячный платёж');
    setText(paymentTitle, title);

    const { rows, loan } = buildSchedule(p);
    setText(loanAmountEl, formatMoney(loan));

    if (rows.length === 0) {
      setText(payMaxEl, '—'); setText(payMinEl, '—'); setText(payFixedEl, '—'); setText(totalEl, '—');
      return;
    }

    if (p.mode === 'diff') {
      diffOnly.forEach(show); annuityOnly.forEach(hide);
      const payments = rows.map(r => r.payment);
      setText(payMaxEl, formatMoney(Math.max(...payments)));
      setText(payMinEl, formatMoney(Math.min(...payments)));
    } else {
      diffOnly.forEach(hide); annuityOnly.forEach(show);
      setText(payFixedEl, formatMoney(rows[0].payment));
    }

    const total = rows.reduce((s, r) => s + r.payment, 0);
    setText(totalEl, formatMoney(total));
  }

  // ===== Schedule table rendering =====
  function openSchedule() {
    const p = getParams();
    const { rows } = buildSchedule(p);
    const periodTitle = (p.frequency === 'quarterly') ? (I18N.thPeriodQ || 'Квартал') : (I18N.thPeriodM || 'Месяц');
    const paymentTitle = (p.frequency === 'quarterly') ? (I18N.thPayQ || 'Квартальный платёж') : (I18N.thPayM || 'Ежемесячный платёж');

    thead.innerHTML = `
      <tr>
        <th>${periodTitle}</th>
        <th>${I18N.thBalance || 'Остаток основного долга'}</th>
        <th>${I18N.thPrincipal || 'Погашение основного долга'}</th>
        <th>${I18N.thInterest || 'Погашение процентов'}</th>
        <th>${paymentTitle}</th>
      </tr>
    `;
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td style="text-align:center">${r.period}</td>
        <td>${formatNumber(r.balance)}</td>
        <td>${formatNumber(r.principal)}</td>
        <td>${formatNumber(r.interest)}</td>
        <td class="payment-cell">${formatNumber(r.payment)}</td>
      </tr>
    `).join('');

    const totalPrincipal = rows.reduce((sum, row) => sum + row.principal, 0);
    const totalInterest  = rows.reduce((sum, row) => sum + row.interest, 0);
    const totalPayment   = rows.reduce((sum, row) => sum + row.payment, 0);
    tfoot.innerHTML = `
      <tr>
        <td style="text-align:center"><strong>${I18N.tfootTotal || 'Итого'}</strong></td>
        <td>—</td>
        <td><strong>${formatNumber(totalPrincipal)}</strong></td>
        <td><strong>${formatNumber(totalInterest)}</strong></td>
        <td class="payment-cell"><strong>${formatNumber(totalPayment)}</strong></td>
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

  function exportSchedule() {
    const p = getParams();
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = LC_SETTINGS.ajaxUrl;
    form.style.display = 'none';

    const addField = (name, value) => {
      const input = document.createElement('input');
      input.type = 'hidden'; input.name = name; input.value = value;
      form.appendChild(input);
    };

    addField('action', 'lc_export_schedule');
    addField('nonce', LC_SETTINGS.nonce);
    addField('cost', String(p.cost));
    addField('dpAmount', String(p.dpAmount));
    addField('rate', String(p.rateAnnual));
    addField('term', String(p.termMonths));
    addField('frequency', p.frequency);
    addField('mode', p.mode);
    addField('lang', lang);

    document.body.appendChild(form);
    form.submit();
    setTimeout(()=> form.remove(), 1000);
  }

  // ===== Events =====
  costInput.addEventListener('change', syncCostFromInput);
  costInput.addEventListener('blur',   syncCostFromInput);
  dpAmount.addEventListener('change',  syncDPFromAmount);
  dpAmount.addEventListener('blur',    syncDPFromAmount);
  dpPercent.addEventListener('change', syncDPFromPercent);
  dpPercent.addEventListener('blur',   syncDPFromPercent);
  rateInput.addEventListener('change', syncRateFromInput);
  rateInput.addEventListener('blur',   syncRateFromInput);
  termInput.addEventListener('change', syncTermFromInput);
  termInput.addEventListener('blur',   syncTermFromInput);
  freqSelect.addEventListener('change', updateFreq);

  openBtn.addEventListener('click', openSchedule);
  modalClose.addEventListener('click', closeSchedule);
  modal.addEventListener('click', (e)=> { if (e.target === modal) closeSchedule(); });
  exportBtn.addEventListener('click', exportSchedule);

  document.addEventListener('keydown', onSecretToggle);

  // init
  recalc();
})();