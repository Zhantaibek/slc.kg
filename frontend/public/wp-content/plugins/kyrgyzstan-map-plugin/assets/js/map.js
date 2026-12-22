// assets/js/map.js
document.addEventListener('DOMContentLoaded', () => {
  const map = L.map('map', {
    crs: L.CRS.Simple,
    minZoom: -1,
    maxZoom: 5,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    zoomControl: true,
    attributionControl: false,
    scrollWheelZoom: false,
    touchZoom: false,
    doubleClickZoom: false,
    boxZoom: false
  });

  // === ЖЕЛЕЗНАЯ РАСКЛАДКА: карта слева, статистика справа ===
  // Делает двухколоночную обёртку, даже если шаблон/кеш мешают
  (function forceTwoColumnLayout(){
    function tryOnce(){
      const mapEl = document.getElementById('map');
      // ищем stats по трём вариантам на случай, если id отличается
      let statsEl = document.getElementById('stats')
                || document.querySelector('.kmap-sidebar')
                || document.querySelector('[data-kmap="stats"]');

      if (!mapEl || !statsEl) return false;

      // уже всё ок — выходим
      if (mapEl.closest('.kmap-layout') && statsEl.closest('.kmap-layout')) return true;

      // общий родитель (куда вставим обёртку)
      const root = mapEl.closest('.kmap-layout')?.parentElement
                || statsEl.closest('.kmap-layout')?.parentElement
                || (mapEl.parentElement || document.body);

      // создаём грид-обёртку
      const wrap = document.createElement('div');
      wrap.className = 'kmap-layout';

      // левая колонка
      const mapCol = document.createElement('div');
      mapCol.className = 'kmap-map-col';
      const mapBox = document.createElement('div');
      mapBox.className = 'kmap-map';

      // вставляем на место карты
      root.insertBefore(wrap, mapEl);
      mapEl.replaceWith(wrap);
      mapBox.appendChild(mapEl);
      mapCol.appendChild(mapBox);
      wrap.appendChild(mapCol);

      // переносим stats в правую колонку
      wrap.appendChild(statsEl);
      statsEl.classList.add('kmap-sidebar');

      // пересчёт размеров карты после перестановки
      setTimeout(() => { try { map.invalidateSize({animate:false}); } catch(e){} }, 0);
      return true;
    }

    // пробуем сразу и ещё несколько раз (если DOM добавится позже из шорткода/билдера)
    let attempts = 0;
    const t = setInterval(() => {
      attempts++;
      if (tryOnce() || attempts > 20) clearInterval(t);
    }, 150);
  })();

  // ====== i18n from PHP (Polylang) ======
  const I = (window.kmapData && kmapData.i18n) ? kmapData.i18n : null;
  const LANG = I?.currentLang || 'ru';
  const tpick = (obj) => (obj && (obj[LANG] ?? obj['ru'] ?? obj['en'])) || '';
  const ROWS = I?.rows ? (I.rows[LANG] || I.rows['ru']) : { leasing_sum:'Сумма лизинга', equipment_qty:'Кол-во техники' };
  const UNIT_MLN = I?.units ? ((I.units[LANG] && I.units[LANG].mln_som) || (I.units['ru'] && I.units['ru'].mln_som) || 'млн сом') : 'млн сом';
  const UPDATED_LABEL = tpick(I?.updated_label || {ru:'Дата формирования отчёта', ky:'Отчёт түзүлгөн күнү', en:'Report generation date'});


  // Показываем имя в UI.
  // RU/KY -> как есть; EN -> транслит кириллицы.
  const trName = (name) => {
    if (!name) return name;
    if (LANG === 'en') return translit(name); // латиницей для EN
    return name;                              // для RU/KY — как в SVG/БД
  };

  // ====== state ======
  let svgW = 1000, svgH = 1000;
  let countryBounds = [[0, 0], [svgH, svgW]];
  let overlay = null;
  let marker = null;
  let titleMarker = null;
  const labelsLayer = L.layerGroup().addTo(map);
  let features = [];
  let currentZoomLevel = map.getZoom();
  let currentView = 'adm1';
  let selectedPin = null;
  let hoverTip = null;

  map.dragging.enable();

  // ====== dictionaries ======
  const industryNames = (I?.industries && I.industries[LANG]) ? I.industries[LANG] : {
    agriculture: 'Сельское хозяйство',
    processing: 'Перерабатывающая промышленность',
    transport: 'Транспорт и логистика',
    construction: 'Строительство и инфраструктура',
    industry: 'Промышленность',
    energy: 'Энергетика и ВИЭ',
    education: 'Образование',
    healthcare: 'Здравоохранение'
  };

  const COUNTRY_NAME     = tpick(I?.country_name || {ru:'Кыргызстан'});
  const BACK_BUTTON_TEXT = tpick(I?.back_button   || {ru:'← Назад к областям'});
  const AY_TITLE = tpick(I?.ayyl_title || {ru:'Айыл аймактары района:'});

  // ====== utils ======
  function ensureBackButton() {
    let btn = document.getElementById('kmap-back');
    const mapEl = document.getElementById('map');

    if (!btn && mapEl) {
      btn = document.createElement('button');
      btn.id = 'kmap-back';
      btn.type = 'button';
      btn.textContent = BACK_BUTTON_TEXT;
      btn.className = 'absolute top-3 left-3 bg-white/95 text-black px-3 py-1 rounded-md shadow text-sm hover:bg-white';
      btn.style.display = 'none';
      mapEl.classList.add('relative');
      mapEl.appendChild(btn);
    }

    if (btn && !btn._kmapBound) {
      btn.onclick = () => { loadADM1(); };
      btn._kmapBound = true;
    }

    if (btn) btn.style.zIndex = '1000';
    return btn;
  }

  function parsePathId(idString) {
    const obj = {};
    (idString || '').split(';').forEach(pair => {
      if (!pair) return;
      const [key, ...rest] = pair.split('=');
      obj[key] = rest.join('=');
    });
    return obj;
  }

  function renderUpdatedFooter() {
  const mapCol = document.querySelector('.kmap-map-col');
  if (!mapCol) return;
  let el = document.getElementById('kmap-updated');
  if (!el) {
    el = document.createElement('div');
    el.id = 'kmap-updated';
    el.className = 'kmap-updated';
    mapCol.appendChild(el);   // теперь всегда внутри колонки!
  }
  const dt = (window.kmapData && kmapData.lastUpdated) ? kmapData.lastUpdated : '';
  el.textContent = dt ? `${UPDATED_LABEL}: ${dt}` : '';
}

  // Простая транслитерация Кир/Рус -> латиница (ASCII)
  function translit(str='') {
    const map = {
      'А':'A','Б':'B','В':'V','Г':'G','Д':'D','Е':'E','Ё':'Yo','Ж':'Zh','З':'Z','И':'I','Й':'I',
      'К':'K','Л':'L','М':'M','Н':'N','О':'O','П':'P','Р':'R','С':'S','Т':'T','У':'U','Ф':'F',
      'Х':'Kh','Ц':'Ts','Ч':'Ch','Ш':'Sh','Щ':'Sch','Ы':'Y','Э':'E','Ю':'Yu','Я':'Ya',
      'Ь':'','Ъ':'',
      'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'zh','з':'z','и':'i','й':'i',
      'к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f',
      'х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'sch','ы':'y','э':'e','ю':'yu','я':'ya',
      // кыргызские
      'Ү':'U','ү':'u','Ө':'O','ө':'o','Ң':'Ng','ң':'ng','Ӊ':'N','ӊ':'n','І':'I','і':'i',
      'А́':'A','а́':'a','Ӭ':'E','ӭ':'e'
    };
    return String(str).split('').map(ch => map[ch] ?? ch).join('');
  }

  function getBoundsFromPath(path) {
    const box = path.getBBox();
    const y1 = svgH - (box.y + box.height);
    const y2 = svgH - box.y;
    const x1 = box.x;
    const x2 = box.x + box.width;
    return [[y1, x1], [y2, x2]];
  }
  function centerOfBounds(b) {
    return [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2];
  }

  function clearLabels() { labelsLayer.clearLayers(); }
  function addLabel(name, latlng) {
    const pin = L.marker(latlng, { opacity: 0, interactive: false }).addTo(labelsLayer);
    pin.bindTooltip(name, { permanent: false, direction: 'center', className: 'kmap-label' }).openTooltip();
  }

  function setTitleMarker(name, latlng) {
    if (titleMarker) map.removeLayer(titleMarker);
    titleMarker = L.marker(latlng, { opacity: 0 })
      .addTo(map)
      .bindTooltip(name, {
        permanent: false,
        direction: 'top',
        offset: [0, -6],
        className: 'kmap-title'
      })
      .openTooltip();
  }

    function formatStats(data) {
      if (!data || typeof data !== 'object') return '<div class="no-data">Нет данных</div>';

      // заголовки таблицы
      const HEADS = {
        ru: { industry:'Отрасль', qty:'Кол-во техники', lease:'Сумма лизинга', total:'Итого' },
        ky: { industry:'Тармак',  qty:'Техникалар саны', lease:'Лизинг суммасы', total:'Жыйынтык' },
        en: { industry:'Industry', qty:'Units of equipment', lease:'Leasing amount', total:'Total' }
      };
      const brSecondWord = (s) => {
        const parts = String(s).split(' ');
        if (parts.length < 2) return s;
        return parts[0] + '<br>' + parts.slice(1).join(' ');
      };
      const H = HEADS[LANG] || HEADS.ru;

      const order = ['agriculture','processing','transport','construction','industry','energy','education','healthcare'];

      let totalQty = 0;
      let totalLease = 0;

      const rows = order.map(k => {
        const v = data[k] || {};
        const name = industryNames[k] || k;
        const qty = Number(v.equipment_quantity ?? 0);
        const lease = Number(v.leasing_amount ?? 0);
        totalQty += qty;
    
      //  totalLease += lease;
		  totalLease = Number((totalLease + lease).toFixed(2));

        return `
          <tr>
            <td class="k3-name">${name}</td>
            <td class="k3-qty">${qty}</td>
            <td class="k3-amt">${lease.toFixed(2)} ${UNIT_MLN}</td>
          </tr>`;
      }).join('');

      return `
        <div class="kmap-three-wrap">
          <table class="kmap-three" aria-label="Статистика по отраслям">
            <thead>
              <tr>
                <th>${H.industry}</th>
                <th>${brSecondWord(H.qty)}</th>
                <th>${H.lease}</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              <tr class="k3-total">
                <td class="k3-name">${H.total}</td>
                <td class="k3-qty">${totalQty}</td>
                <td class="k3-amt">${totalLease} ${UNIT_MLN}</td>
              </tr>
            </tbody>
          </table>
        </div>`;
    }


  function paintPathBase(path) {
    const attrs = parsePathId((path.closest('[id]') || path).getAttribute('id') || '');
    const isRegion = (attrs.level === 'region');
    const isBishkek = (attrs.data_bishkek === 'true');
    const base = (isRegion && isBishkek) ? '#1e3a8a' : '#022068';
    path.style.fill = base;
    path.dataset.defFill = base;
    path.style.cursor = 'pointer';
    path.style.stroke = '#fff';
    path.style.strokeWidth = '0.5';
    path.style.pointerEvents = 'all';
  }

  function updateLabelsByZoom() {
    clearLabels();
    if (currentView === 'adm2') return; // <-- НИЧЕГО не показываем на районах
    // если хочешь лейблы на ADM1 — оставь строку ниже
    // showLabelsByLevel('region');
  }
  function showLabelsByLevel(level) {
    features.forEach(feature => {
      if (feature.level === level && feature.name) addLabel(trName(feature.name), feature.center);
    });
  }

  function placeSelectedPin(name, latlng) {
    if (selectedPin) { map.removeLayer(selectedPin); selectedPin = null; }
    selectedPin = L.marker(latlng, {
      icon: L.divIcon({
        className: 'kmap-selected-pin',
        html: '<div style="width:12px;height:12px;border-radius:50%;background:#fff;border:3px solid #CA9E67;box-shadow:0 0 0 2px #022068;"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      })
    }).addTo(map);

    // было permanent:false — из-за этого подпись пропадала
    selectedPin.bindTooltip(name, {
      permanent: true,          // <-- Делаем постоянной
      direction: 'top',
      offset: [0, -10],
      className: 'kmap-label'
    }).openTooltip();           // <-- и сразу открываем
  }

  // ====== initial country stats ======
  function loadKyrgyzstanStats() {
    // slc.kg Next.js: the two-column layout is built on a 150 ms timer (forceTwoColumnLayout). The slow
    // WordPress AJAX always answered after it; a fast answer came first, so the map was fitted to the
    // full-width container and the report date line was skipped. Wait for the layout (as before, ~3 s max).
    if (!document.querySelector('.kmap-map-col') && (loadKyrgyzstanStats.tries = (loadKyrgyzstanStats.tries || 0) + 1) <= 22) {
      setTimeout(loadKyrgyzstanStats, 150);
      return;
    }
    fetch(`${kmapData.ajaxurl}?action=kmap_get_stats&level=country&name=Кыргызстан&code=`)
      .then(r => r.json())
      .then(data => {
        document.getElementById('stats-title').textContent = COUNTRY_NAME;
        document.getElementById('stats-content').innerHTML = formatStats(data);
        renderUpdatedFooter();
        document.getElementById('ayyl-list').innerHTML = '';
		map.fitBounds(countryBounds, { padding: [50, 50] });
        if (marker) { map.removeLayer(marker); marker = null; }
        if (titleMarker) { map.removeLayer(titleMarker); titleMarker = null; }
      })
      .catch(err => console.error('Ошибка загрузки статистики по Кыргызстану:', err));
  }

  // ====== regions (ADM1) handlers ======
  function attachRegionHandlers(path, overlayRoot) {
    path.addEventListener('mouseover', (e) => {
      e.stopImmediatePropagation();
      const el = e.currentTarget;
      el.style.fill = '#CA9E67';

      const carrier = el.closest('[id]') || el;
      const attrs = parsePathId(carrier.getAttribute('id') || '');
      const nameKg = attrs.display_name || '';
      const nameUI = trName(nameKg);
      const b = getBoundsFromPath(el);
      const center = centerOfBounds(b);

      if (hoverTip) { map.removeLayer(hoverTip); hoverTip = null; }
      hoverTip = L.tooltip({
        permanent: false,
        direction: 'top',
        offset: [0, -6],
        className: 'kmap-hover'
      })
      .setLatLng(center)
      .setContent(nameUI)
      .addTo(map);
    });

    path.addEventListener('mouseout', (e) => {
      e.stopImmediatePropagation();
      const p = e.currentTarget;
      p.style.fill = p.dataset.defFill || '#022068';
      if (hoverTip) { map.removeLayer(hoverTip); hoverTip = null; }
    });

    path.addEventListener('click', (e) => {
      e.stopImmediatePropagation();
      const el = e.currentTarget;
      const carrier = el.closest('[id]') || el;
      const attrs = parsePathId(carrier.getAttribute('id') || '');
      const regionNameKg = attrs.display_name || '';
      const level = attrs.level || 'region';

      // right panel title localized
      document.getElementById('stats-title').textContent = trName(regionNameKg);

      // stats by region (backend keeps KG key)
      fetch(`${kmapData.ajaxurl}?action=kmap_get_stats&level=${level}&name=${encodeURIComponent(regionNameKg)}&code=`)
        .then(r => r.json())
        .then(data => {
          document.getElementById('stats-content').innerHTML = formatStats(data);
          renderUpdatedFooter();
        })
        .catch(() => {});

      // load ADM2 svg for that region
      const adm2Url = (kmapData.adm2Map || {})[regionNameKg];
      if (!adm2Url) return;

      loadADM2(adm2Url);

      const backBtn = document.getElementById('kmap-back');
      if (backBtn) backBtn.classList.remove('hidden');
    });
  }

  // ====== districts (ADM2) handlers ======
  function attachDistrictHandlers(path) {
    path.style.fill = '#022068';
    path.style.stroke = '#fff';
    path.style.strokeWidth = '0.5';
    path.style.cursor = 'pointer';

    path.addEventListener('mouseover', (e) => {
      path.style.fill = '#CA9E67';
      // ТУЛТИП с названием района (как на ADM1)
      const a = parsePathId((path.closest('[id]') || path).getAttribute('id') || '');
      const nameUI = trName(a.display_name || '');
      const b = getBoundsFromPath(path);
      const center = centerOfBounds(b);

      if (hoverTip) { map.removeLayer(hoverTip); hoverTip = null; }
      hoverTip = L.tooltip({
        permanent: false,
        direction: 'top',
        offset: [0, -6],
        className: 'kmap-hover'
      })
      .setLatLng(center)
      .setContent(nameUI)
      .addTo(map);
    });

    path.addEventListener('mouseout', () => {
      if (!path.classList.contains('active-district')) path.style.fill = '#022068';
      if (hoverTip) { map.removeLayer(hoverTip); hoverTip = null; }
    });


    path.addEventListener('click', () => {
      const a = parsePathId((path.closest('[id]') || path).getAttribute('id') || '');
      const districtNameKg = a.display_name || 'Район';
      const districtNameUI = trName(districtNameKg);

      L.popup()
      .setLatLng(centerOfBounds(getBoundsFromPath(path)))
      .setContent(`<b>${districtNameUI}</b>`)
      .openOn(map);

      if (overlay) {
        overlay.getElement().querySelectorAll('path').forEach(p => {
          p.classList.remove('active-district');
          p.style.fill = '#022068';
        });
      }
      path.classList.add('active-district');
      path.style.fill = '#CA9E67';

      const bounds = getBoundsFromPath(path);
      const center = centerOfBounds(bounds);
      placeSelectedPin(districtNameUI, center);

      // stats (send KG)
      fetch(`${kmapData.ajaxurl}?action=kmap_get_stats&level=district&name=${encodeURIComponent(districtNameKg)}&code=`)
        .then(r => r.json())
        .then(data => {
          document.getElementById('stats-title').textContent = districtNameUI; // UI localized
          document.getElementById('stats-content').innerHTML = formatStats(data);
          renderUpdatedFooter();
        })
        .catch(() => {});

      // ayyl aymaks list (send KG)
      fetch(`${kmapData.ajaxurl}?action=kmap_get_ayyl_aymaks&district=${encodeURIComponent(districtNameKg)}&code=`)
        .then(r => r.json())
        .then(ayylList => {
          if (!Array.isArray(ayylList) || ayylList.length === 0) {
            document.getElementById('ayyl-list').innerHTML = '';
            return;
          }
          let html = `
            <div class="ayyl-list-container">
              <h3 class="ayyl-list-title">${AY_TITLE}</h3>
              <div class="ayyl-scroll-container">
          `;
          ayylList.forEach(ayyl => {
            const ds = ayyl.stats ? JSON.stringify(ayyl.stats).replace(/"/g, '&quot;') : '{}';
            const ayylDisplay = (LANG === 'en') ? translit(ayyl.name) : ayyl.name;
            html += `
              <div class="ayyl-item" data-stats="${ds}" data-name="${ayylDisplay}">
                <span class="ayyl-name">${ayylDisplay}</span>
                <span class="ayyl-stats-badge">${ayyl.stats ? '📊' : ''}</span>
              </div>`;
          });
          html += '</div></div>';
          document.getElementById('ayyl-list').innerHTML = html;

          document.querySelectorAll('.ayyl-item').forEach(item => {
            item.addEventListener('click', () => {
              document.querySelectorAll('.ayyl-item').forEach(i => i.classList.remove('active'));
              item.classList.add('active');
              const stats = JSON.parse(item.dataset.stats || '{}');
              document.getElementById('stats-content').innerHTML = formatStats(stats);
              renderUpdatedFooter();
              document.getElementById('stats-title').textContent = item.dataset.name; // ayyl names as-is
            });
          });
        })
        .catch(() => {
          document.getElementById('ayyl-list').innerHTML = '';
        });
    });
  }

  // ====== layer loaders ======
  function mountOverlayFromSVGText(svgText, onEachPath) {
    if (overlay) { map.removeLayer(overlay); overlay = null; }
    if (hoverTip) { map.removeLayer(hoverTip); hoverTip = null; }

    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const svgEl = doc.documentElement;
    const vb = (svgEl.getAttribute('viewBox') || '0 0 1000 1000').split(/\s+/).map(Number);
    svgW = vb[2] || 1000;
    svgH = vb[3] || 1000;
    countryBounds = [[0, 0], [svgH, svgW]];
    overlay = L.svgOverlay(svgEl, countryBounds, { interactive: true, className: 'kmap-svg' }).addTo(map);
	map.fitBounds(countryBounds, { padding: [50, 50] });

    const overlayRoot = overlay.getElement();
    features = [];

    overlayRoot.querySelectorAll('path').forEach(path => {
      const idCarrier = (path.closest('[id]') || path);
      if (!idCarrier.getAttribute('id')) return;

      paintPathBase(path);
      const attrs = parsePathId(idCarrier.getAttribute('id') || '');
      const b = getBoundsFromPath(path);
      const center = centerOfBounds(b);

      features.push({
        level: attrs.level,
        name: attrs.display_name,
        center: center,
        element: path
      });

      if (typeof onEachPath === 'function') onEachPath(path, overlayRoot);
    });

    updateLabelsByZoom();
  }

  function loadADM1() {
    fetch(kmapData.adm1Url)
      .then(r => r.text())
      .then(svgText => {
        mountOverlayFromSVGText(svgText, (path, overlayRoot) => {
          attachRegionHandlers(path, overlayRoot);
        });

        currentView = 'adm1';
        const backBtn = ensureBackButton();
        if (backBtn) {
          backBtn.style.display = 'none';
          backBtn.textContent = BACK_BUTTON_TEXT; // refresh on language change
        }
        updateLabelsByZoom();
        if (hoverTip) { map.removeLayer(hoverTip); hoverTip = null; }
        loadKyrgyzstanStats();
      })
      .catch(err => console.error('Ошибка загрузки SVG областей:', err));
  }

  function loadADM2(adm2Url) {
    fetch(adm2Url)
      .then(r => r.text())
      .then(svgText => {
        mountOverlayFromSVGText(svgText, (path) => {
          attachDistrictHandlers(path);
        });

        currentView = 'adm2';
        updateLabelsByZoom();

        const backBtn = document.getElementById('kmap-back');
        if (backBtn) {
          backBtn.style.display = 'block';
          backBtn.textContent = BACK_BUTTON_TEXT;
        }
      })
      .catch(err => console.error('Ошибка загрузки SVG районов:', err));
  }

  // back button if exists in DOM
  const backBtn = document.getElementById('kmap-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => { loadADM1(); });
  }

  map.on('zoomend', () => {
    currentZoomLevel = map.getZoom();
    updateLabelsByZoom();
  });

  // start
  ensureBackButton();
  loadKyrgyzstanStats();
  loadADM1();

  // <<< ДОБАВЛЕНО: корректный ререндер карты при изменении размеров колонки
  const invalidate = () => map.invalidateSize({animate:false});
  window.addEventListener('resize', invalidate);
  // после первого рендера — тоже дернуть
  setTimeout(invalidate, 0);
});