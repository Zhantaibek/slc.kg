# slc.kg — новый фронтенд (Next.js)

Переписывание сайта ОАО «ГЛК» с WordPress на Next.js **с сохранением текущего UX/UI один в один**.

## Как это устроено

Миграция идёт постранично («strangler»): Next.js отдаёт уже переписанные страницы,
а всё остальное прозрачно проксирует на WordPress (`fallback`-rewrite в `next.config.ts`).
Сайт всегда работает целиком.

| Что | Где |
|---|---|
| Маршруты (те же URL, что в WordPress) | `src/app/…` — по папке на URL: `(home-ky)` → `/`, `ru/home` → `/ru/home/`, `en/home-english` → `/en/home-english/` |
| Сборка layout + страница + метаданные для перенесённой страницы | `src/legacy/legacyRoute.tsx` |
| Оболочка темы Avantage: `<html>`, `<body>`, стили в исходном порядке | `src/legacy/LegacyDocument.tsx` |
| Загрузка старых скриптов (jQuery, слайдеры, карта…) после гидратации | `src/legacy/LegacyScripts.tsx` |
| SEO-метаданные из Yoast → Metadata API | `src/legacy/metadata.ts` |
| Разметка, импортированная из WordPress (генерируется, не править руками) | `src/legacy/generated/<lang>/<slug>/` |
| **Переписанные компоненты** (на данных) | `src/components/site/` — шапка: `Header.tsx` |
| **Контент** (меню, логотипы, соцсети; позже — из CMS) | `src/content/` — `header.ts`, типы в `types.ts` |
| Тесты эквивалентности: компонент выдаёт тот же HTML, что WordPress | `src/components/**/*.test.tsx` (`npm test`) |
| CSS/JS/шрифты темы и плагинов (те же пути) | `public/wp-content/…`, `public/wp-includes/…` |
| Медиафайлы `/wp-content/uploads/…` | пока отдаёт WordPress (через прокси) |

### Этапы
1. **Импорт** — страница один раз конвертируется из HTML WordPress в React-компоненты
   (`npm run legacy:import -- /ru/home/ ru home`). Разметка, классы и порядок стилей те же,
   поэтому страница совпадает пиксель в пиксель.
2. **Рефакторинг** — сгенерированные компоненты постепенно переносятся в `src/components`
   и переводятся на данные (меню, тексты, новости — из CMS), jQuery-поведение переписывается на React.
3. **Отключение WordPress** — когда прокси больше не нужен.

После каждого шага — **скриншотная сверка** с оригиналом.

### Как переписывается блок (на примере шапки)
1. Данные блока выносятся в `src/content/` (для шапки — `scripts/legacy/extract-header.mjs`, один раз).
2. Пишется компонент в `src/components/site/`, который из этих данных строит ту же разметку.
3. Тест сравнивает HTML компонента с импортированной разметкой WordPress на всех языках
   (порядок атрибутов не важен, текст и пробелы — важны: тема верстает меню inline-блоками).
4. Компонент подключается в `src/legacy/legacyRoute.tsx` вместо сгенерированного, затем скриншотная сверка.
   Секцию контента страницы заменяют через `replace` (сгенерированный `Content` принимает
   `replace={{ Section06: … }}`); legacy-скрипты, которые мешают новому компоненту, отключают через `dropScripts`.
   Для главных страниц оба списка — в `src/legacy/home.tsx`.

Сделано: **шапка** (меню, логотипы, соцсети, подсветка текущего пункта меню), **подвал** (`src/components/site/Footer.tsx` + `src/content/footer.ts`; блоки Bold Builder — `src/components/bb/BoldBuilder.tsx`, переиспользуются для контента страниц),
**«Наши реализованные проекты»** и **«Последние новости»** на главных (`ProjectsSection.tsx`, `NewsSection.tsx` с общей оболочкой `HomeSection.tsx` в `src/components/site/`;
данные — `src/content/home.ts`, `projects.ts`, `news.ts`; новости извлечены из импортированной разметки `scripts/legacy/extract-news.mjs`).
В WordPress плитки проектов подгружались AJAX-запросом с nonce, который в импортированной разметке устаревал, и сетка оставалась пустой.
Теперь они рендерятся на сервере, а от скрипта темы оставлена только раскладка masonry (`src/components/bb/PortfolioTiles.tsx`).
Данные извлечены `scripts/legacy/extract-projects.mjs`; там же сохраняются ответы WordPress для теста (`src/test/fixtures/portfolio-tiles/`).

### Движок Bold Builder (`src/components/bb/engine/`)
Страницы WordPress собраны из шорткодов Bold Builder (`[bt_bb_section][bt_bb_row][bt_bb_column]…`).
Вместо ручного переписывания каждой секции контент берётся из базы как данные, и движок рендерит его так же, как плагин:
- `scripts/legacy/export-bb-pages.mjs` выгружает шорткоды страниц в `src/content/pages/<lang>/<slug>.json`,
  а используемые картинки — в `src/content/media.json` (размеры, srcset, наличие .webp);
- `shortcodes.mjs` — парсер шорткодов (как в WordPress); `layout.tsx`, `content.tsx` — элементы, перенесённые из PHP
  плагина и темы Avantage; `media.tsx` — `wp_get_attachment_image` + `<picture>` с WebP; `formatting.ts` — `wpautop`/`wptexturize`;
- `render.test.tsx` сверяет каждую секцию с импортированной разметкой WordPress. Неподдержанный элемент
  выбрасывает `UnsupportedError`, поэтому секция подключается (`BbSection` в `src/legacy/home.tsx`), только когда тест зелёный.

Поддержано: section (фоны, покрывающие картинки), row, row_inner, column, column_inner (фоны), headline, separator,
floating_element, floating_image, image, button, text, service (+ иконки), accordion, counter, raw_content, content_slider.
Главные страницы (все три языка) целиком рендерятся движком, кроме двух динамических блоков — «Проекты» и «Новости»
(отдельные компоненты на данных, см. выше). Импортированная разметка контента главных больше не используется.
`BB_REPORT=<файл> npm test` пишет отчёт: какие секции совпадают и какой элемент ещё не поддержан.

### Остальные страницы
`node scripts/legacy/export-bb-pages.mjs` выгружает **все** страницы Bold Builder: контент → `src/content/pages/<lang>/<имя>.json`
(вместе с SEO-тегами Yoast, JSON-LD, классами `<body>` и ссылками переключателя языков), список — `manifest.json`,
снимок контента из WordPress → `src/test/fixtures/pages/` (эталон для теста).
- `src/content/pages/served.ts` — `SERVED`: страницы, которые отдаёт Next.js. `src/proxy.ts` переписывает их адрес
  на внутренний маршрут `src/app/(bb)/bb-page/[id]`; все прочие адреса по-прежнему уходят в WordPress.
- Оформление страницы (`src/legacy/bbPage.tsx`): стили и скрипты темы — от импортированной главной того же языка
  (они одинаковы на всех страницах), шапка/подвал/хвост (`BodyTail` с переключателем языков) — компоненты на данных.
- `pages.test.tsx` сверяет каждую страницу из `SERVED` со снимком WordPress посекционно;
  `BB_PAGES_REPORT=<файл> npm test` — отчёт по всем страницам (что совпадает, чего не хватает).
- После повторного экспорта перезапустить `npm run dev`: Turbopack не всегда подхватывает изменённые JSON.

### Новости (записи)
- `node scripts/legacy/export-posts.mjs` → `src/content/posts/<lang>/<id>.json` (текст, дата, рубрики, теги, галерея,
  SEO/шапка страницы) и снимки WordPress → `src/test/fixtures/posts/`.
- Разметка — `src/components/site/Post.tsx` (шаблоны темы `single.php`, `views/prev_next.php`, `sidebar.php`):
  текст через `wptexturize`/`wpautop` с типографикой языка (в RU — «ёлочки» и длинное тире), «Назад/Вперёд» и
  боковая колонка (архив по месяцам, облако тегов) вычисляются из списка записей.
- Маршрут `src/app/(bb)/bb-post/[id]`, адреса записей переписывает `src/proxy.ts`; исключения — `NOT_SERVED`
  в `src/content/posts/served.ts`. `Post.test.tsx` сверяет все записи со снимками.

### Страницы проектов
- `node scripts/legacy/export-posts.mjs portfolio` → `src/content/cases/` (тот же формат, что у записей), снимки →
  `src/test/fixtures/cases/`. Разметка — `src/components/site/Case.tsx` (`views/portfolio/single/standard.php`):
  галерея (слайдер), текст, «Назад/Вперёд»; маршрут `src/app/(bb)/bb-case/[id]`; `Case.test.tsx` сверяет все 36.

### Ленты новостей
- `node scripts/legacy/export-lists.mjs` (после экспорта записей) → `src/content/lists/manifest.json`: лента новостей и её
  страницы, архивы по месяцам, рубрики, теги — по каждому языку, с SEO и шапкой; снимки → `src/test/fixtures/lists/`.
- Какие записи в ленте — вычисляется из записей (`listPosts`), так что новые записи попадают в ленты без повторного экспорта.
- Разметка — `src/components/site/PostList.tsx` (`views/post/list/standard.php`): заголовок и кнопка карточки — элементы
  движка Bold Builder (как в теме), выжимка — 55 слов текста и «...», пагинация по 10.
- Маршрут `src/app/(bb)/bb-list/[id]`, адреса — `src/content/lists/served.ts`; `PostList.test.tsx` сверяет все ленты.
- Ленивую загрузку логотипов подвала WordPress решает по счёту картинок на странице, включая картинки в текстах записей
  (смайлики), даже если текст идёт только на выжимку: см. `contentImageCount`.

### Лизинговый калькулятор
- Расчёты — `src/lib/leasing.ts` (перенос `calculator.js` плагина); `leasing.test.ts` прогоняет оригинальные
  функции из `public/wp-content/plugins/leasing-calculator/assets/js/calculator.js` рядом с портом на 1 120 наборах
  параметров — результаты совпадают бит в бит.
- Разметка и тексты — `src/content/leasingCalculator.ts` (извлечены `scripts/legacy/extract-calculator.mjs` из PHP-шаблона,
  байт в байт), поведение — `src/components/calculator/` (старый скрипт на страницах движка отключён).
- Скачивание графика — `POST /api/leasing-schedule/` (тот же .xls, что отдавал WordPress, но без nonce WordPress).

### Подвал на кыргызском
Внизу подвала на KY-страницах — главное кыргызское меню (верхний уровень, без id). Импортированная KY-главная показывала
русское меню: локальный WordPress отдаёт вместо KY-главной другую страницу, поэтому эталон для KY-подвала —
обычная KY-страница (`src/test/fixtures/footer/`).

### Страница 404
- `node scripts/legacy/export-404.mjs` → `src/content/notFound.json`: страница «не найдено» на каждом языке
  (шаблон темы `404.php` с настройками темы), маршрут `src/app/(bb)/bb-404/[lang]`.
- Пока за Next.js стоит WordPress, неизвестные адреса уходят к нему. При `LEGACY_ORIGIN=none` (без WordPress)
  `src/proxy.ts` отдаёт на них эту страницу со статусом 404. `notFound()` в маршруте не используется:
  при собственном корневом layout Next.js отдал бы вместо страницы свою аварийную оболочку.
- Сравнение адресов, которые у WordPress и Next.js разные: `npm run visual:compare -- /ru/нет-такой/=/bb-404/ru/`.

### Работа без WordPress (`LEGACY_ORIGIN=none`)
- **Медиафайлы** `/wp-content/uploads/…` — из папки `UPLOADS_DIR` (`src/app/bb-media`, `src/lib/media.ts`). Отдаются
  только картинки, PDF, DOCX/XLSX и CSS Elementor; `.php`, `.html` и прочее из uploads — 404 (в uploads взломанного
  сайта лежат `.php`). Без `UPLOADS_DIR` медиа по-прежнему отдаёт WordPress.
- **Карта Кыргызстана** на главных: `node scripts/legacy/export-kmap.mjs` → `src/content/kmap.json` (айыл аймаки, их
  показатели, иерархия областей/районов) и ответы WordPress → `src/test/fixtures/kmap/`. AJAX-запросы карты
  (`admin-ajax.php?action=kmap_…`) отвечает `src/app/api/kmap` (`src/lib/kmap.ts`, перенос `includes/data.php`);
  `kmap.test.ts` сверяет все 106 ответов. SVG карты — в `public/`.
  В копии `map.js` одна правка: статистика страны запрашивается после того, как скрипт построил раскладку карты.
  Медленный WordPress всегда отвечал позже, быстрый ответ приходил раньше, и карта получала не тот масштаб,
  а дата отчёта не показывалась.
- **Карта сайта Yoast и robots.txt**: `node scripts/legacy/export-sitemaps.mjs` → `src/content/sitemaps.json`
  и стиль `main-sitemap.xsl` в `public/`. Отдаёт `src/app/bb-sitemap` (`src/lib/sitemap.ts`), `/sitemap.xml` → 301 на
  `/sitemap_index.xml`. Адреса, которых Next.js не отдаёт (формы, страницы айыл аймаков плагина карты, автор, `/cases/`,
  служебные страницы темы), из карт убираются, пустые карты — из индекса.
- **RSS**: `node scripts/legacy/export-feeds.mjs` (после `export-sitemaps.mjs`) обходит все отдаваемые страницы
  в WordPress и сохраняет ссылки на ленты из их `<head>` (`src/content/feeds.json`, их выводит `legacyMetadata` и
  в режиме с WordPress) и сами ленты (`feedBodies.json`, отдаёт `src/app/bb-feed`). Ленты комментариев WordPress
  объявляет, но отвечает на них 404 — без WordPress так же.
- Пока WordPress стоит за Next.js, карта Кыргызстана, медиа, карты сайта, RSS и robots.txt идут к нему.

### Подвал на записях, лентах и проектах
Эти страницы собраны не Bold Builder, и WordPress пропускает шаблон подвала через `wpautop`: нет обёртки `bt_bb_wrapper`,
вокруг секций и внутри текстовых блоков появляются пустые `<p>` (подвал выше на 36–56 px). `SiteFooter` с `autop`
воспроизводит это (`SiteShell` в `src/legacy/bbPage.tsx`); эталон — `src/test/fixtures/footer/ru-post-6683.html`.

Тесты запускать из пути с заглавной буквой диска (`cd C:\Users\…\frontend`): если VS Code открыл папку как `c:\…`, vitest загружается дважды и падает с `Cannot read properties of undefined (reading 'config')`.

## Разработка

Нужен запущенный локальный WordPress на `http://localhost:8080` (см. `../docker-compose.local.yml`).

```powershell
npm install
npx playwright install chromium   # один раз, для сверки
npm run dev                       # http://localhost:3000/ru/home/
```

Импорт / обновление страницы из WordPress:

```powershell
npm run legacy:import -- /ru/home/ ru home
```

Перенести новую страницу: импортировать её, затем создать папку маршрута с тем же URL
и три файла по образцу `src/app/ru/home/` (`legacy-page.ts`, `layout.tsx`, `page.tsx`).
Каждая перенесённая страница — отдельный корневой layout (у страниц разные `<html lang>` и классы `<body>`).

Перенесены: главные `/` (KY), `/ru/home/` (RU), `/en/home-english/` (EN).

Тесты (эквивалентность разметки):

```powershell
npm test
```

Скриншотная сверка (WordPress vs Next.js, ширины 375 / 768 / 1440):

```powershell
npm run visual:compare -- /ru/home/
```

Результат — `visual-diff/*-diff.png` (красным — отличающиеся пиксели, пурпурным — разница в высоте)
и `visual-diff/report.json`.

### Переменные окружения
- `LEGACY_ORIGIN` — адрес WordPress (по умолчанию `http://localhost:8080`)
- `NEXT_PUBLIC_SITE_URL` — публичный адрес сайта для canonical/OG (по умолчанию `https://slc.kg`)
