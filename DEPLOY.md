# Публикация

## Проверка перед коммитом

1. `npm run build` — сборка должна проходить без ошибок.
2. `git add -A`
3. `git commit -m "краткое описание"`
4. `git push origin main`

Деплой выполняют GitHub Actions и Cloudflare. `wrangler pages deploy` не использовать.
Секреты, `.env` и токены в репозиторий не добавлять.

## Куда публикуется

| Адрес | Хостинг | Сборка |
| --- | --- | --- |
| `https://ivaviva.ru/`, `https://www.ivaviva.ru/` — основной рабочий | GitHub Pages (custom domain) | `.github/workflows/pages.yml`, `SITE_URL=https://ivaviva.ru`, `SITE_BASE=/` |
| `https://nazadnem-cyber.github.io/iva/` | GitHub Pages (адрес проекта) | перенаправляет на `https://ivaviva.ru/` |
| Cloudflare Pages (`iva`) | резервный, домен на него не указывает | тот же `main`, `SITE` по умолчанию `https://ivaviva.ru` |

- DNS домена — в Cloudflare, но только DNS only (серое облако):
  `A @` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`;
  `CNAME www` → `nazadnem-cyber.github.io`. Прокси Cloudflare для этого домена обрывает
  соединение в российских сетях, поэтому оранжевое облако включать нельзя.
- Ветка `main` защищена: 1 approving review, `enforce_admins: true`. Прямой push требует
  временно снять защиту и вернуть её обратно после push.
- `npm run prebuild` пересобирает `public/robots.txt` и `public/og.png` под текущие
  `SITE_URL`/`SITE_BASE`, поэтому коммитить их вручную не нужно — они всегда пересоздаются.
- Форма заявки: основной путь из браузера — dispatch в GitHub Actions (`lead-to-telegram.yml`),
  который вызывает воркер `https://api.ivaviva.ru` (Telegram + почта + KV); резервный — прямой
  POST в воркер, затем переход на `https://api.ivaviva.ru/send`. Воркер лежит в `worker/`,
  деплой: `cd worker && npx wrangler deploy` (кастомный домен `api.ivaviva.ru` и `workers_dev`
  заданы в `worker/wrangler.toml`).
- Проверка сборки под домен:
  `SITE_URL=https://ivaviva.ru SITE_BASE=/ npm run build`.
