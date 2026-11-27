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

Сделано: **шапка** (меню, логотипы, соцсети, подсветка текущего пункта меню).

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
