# slc.kg

Сайт ОАО «Государственная лизинговая компания».

- [`frontend/`](frontend/) — новый сайт на Next.js, переписывается с WordPress с сохранением UX/UI один в один.
  Подробности — в [frontend/README.md](frontend/README.md).
- `docker-compose.local.yml`, `docker/` — локальный WordPress (MariaDB 10.11 + PHP 8.3/Apache),
  нужен новому фронтенду как источник страниц, ещё не перенесённых на Next.js.

Код WordPress, дампы базы и загруженные файлы в репозиторий не входят.

## Локальный WordPress

1. Положить файлы WordPress в корень этой папки и дамп базы как `slc_prod.sql`.
2. `copy .env.example .env` и указать пароль базы из `wp-config.php`.
3. Запустить:

```powershell
docker compose -f docker-compose.local.yml up -d
```

Сайт: http://localhost:8080. После первого импорта дампа заменить адреса прода на локальный
(`wp search-replace 'https://slc.kg' 'http://localhost:8080'`, см. WP-CLI).
