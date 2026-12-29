# IVA — сайт-визитка

Сайт для ИП: ИТ-услуги, маркетинг и дизайн для малого бизнеса. Astro 7, статическая сборка, светлый «дорогой» дизайн, форма заявки без базы данных.

- **Сайт:** собирается в `dist/`, деплоится на Cloudflare Pages.
- **Контент:** Markdown в `src/content/blog/`, редактируется через Decap CMS (`/admin/`).
- **Заявки:** Cloudflare Pages Function / Worker → резерв в Cloudflare KV (`LEADS`, 90 дней) → Telegram + почта (Cloudflare Email Service / Zoho Mail).
- **Контакты и реквизиты:** один файл `src/data/site.json`.

## Стек

- Astro 7, `output: 'static'`, TypeScript strict
- `@astrojs/sitemap`, `@astrojs/rss`
- Self-hosted шрифты `@fontsource/unbounded` и `@fontsource/golos-text`
- Никаких Tailwind, UI-китов и jQuery
- `sharp` для генерации `og.png` перед сборкой

## Локальный запуск

Нужен Node.js **22.23.4+** (проверено на 26.x) и npm.

```bash
npm install
npm run dev
```

Сборка:

```bash
npm run build
```

`prebuild` автоматически создаёт `public/og.png` и `public/robots.txt` из `SITE` в `astro.config.mjs`. Не редактируйте эти два файла вручную — они перезапишутся.

Предпросмотр собранного сайта:

```bash
npm run preview
```

## Структура

```
src/
  components/        # Header, Footer, формы, карточки, FAQ, виджет
  content/blog/      # 5 статей, Markdown
  data/
    site.json        # бренд, контакты, реквизиты — единственный источник
    services.ts      # 3 направления и 20 услуг
    faq.ts           # вопросы для FAQ и JSON-LD
  layouts/BaseLayout.astro
  lib/               # schema.org, форматирование дат
  pages/             # /, /services/, /about/, /blog/, /contacts/, /privacy/, 404
  scripts/site.ts    # меню, аккордеоны, reveal, форма, Turnstile
  styles/global.css  # дизайн-токены и общие стили
public/
  admin/             # Decap CMS
  _headers           # кэширование и security-заголовки
  favicon.svg
  uploads/           # загрузки из CMS
worker/              # приём заявок: Telegram + Zoho Mail
worker-oauth/        # GitHub OAuth для Decap CMS
scripts/             # генерация og.png и robots.txt
```

## Домен и URL

Все абсолютные URL на сайте берутся из `SITE` в `astro.config.mjs`. Домен нигде не захардкожен в страницах.

Перед запуском на новом домене:

1. Поменяйте `SITE` в `astro.config.mjs`.
2. Пересоберите сайт — sitemap, canonical, OG и `robots.txt` обновятся.
3. Обновите `ALLOWED_ORIGINS` у воркера заявок и `CMS_ORIGIN` у OAuth-воркера.
4. Обновите `base_url` в `public/admin/config.yml`, если OAuth-воркер переехал.

## Форма заявки

Форма есть на главной (блок «Заявка») и на `/contacts/`. Поля: имя, телефон/email/@ник, услуга, сообщение, обязательное согласие. Есть honeypot и скрытый timestamp.

Поведение:

- Если `PUBLIC_LEAD_ENDPOINT` **не задан**, форма сразу показывает режим «Напишите нам напрямую» с Telegram и WhatsApp. Ошибок нет.
- Если задан — отправляет заявку. Успех: панель «Заявка отправлена». Ошибка сети или сервера: сообщение с кнопками мессенджеров.
- Форма пробует каналы по очереди: свой `/api/lead` на домене сайта (Pages Function, если задан `PUBLIC_LEAD_ENDPOINT_FALLBACK`), затем dispatch в GitHub Actions (`lead-to-telegram.yml` — основной путь для статического GitHub Pages, работает там, где режутся Cloudflare-домены), затем прямой POST в воркер `PUBLIC_LEAD_ENDPOINT` (`text/plain` без CORS preflight). У каждого шага свой таймаут, поэтому «зависший» канал не блокирует запасной.
- Если запрос ушёл, а ответ не вернулся (обрыв связи), форма не пишет «Не получилось отправить»: показывается панель «Связь прервалась» с готовым текстом для Telegram. Любой ответ 2xx считается доставкой.
- Turnstile подключается только если задан `PUBLIC_TURNSTILE_SITEKEY` **и** `TURNSTILE_SECRET` на воркере.

Переменные Cloudflare Pages (Settings → Environment variables):

| Переменная | Обязательно | Значение |
| --- | --- | --- |
| `PUBLIC_LEAD_ENDPOINT` | да, для работы формы | URL воркера заявок: `https://api.ivaviva.ru` (кастомный домен воркера `iva-lead`; `workers.dev` в российских сетях часто недоступен) |
| `PUBLIC_LEAD_ENDPOINT_FALLBACK` | нет | Необязательный запасной адрес. Для GitHub Pages оставьте пустым: там нет `/api/lead` и запрос даёт лишний 405. Для Cloudflare Pages укажите `/api/lead` |
| `PUBLIC_TURNSTILE_SITEKEY` | нет | Site key Turnstile |
| `TELEGRAM_BOT_TOKEN` | да, для `functions/api/lead.js` | Секрет BotFather — задаётся **только** в панели Cloudflare как Secret, не в репозитории |
| `TELEGRAM_CHAT_ID` | да, для `functions/api/lead.js` | ID чата, куда приходят заявки |

### Резерв заявок: Cloudflare KV (`LEADS`)

Каждая заявка сначала сохраняется в KV namespace `LEADS` со сроком жизни 90 дней и статусом
`pending`, затем отправляется в Telegram и на почту (до трёх повторных попыток на канал). После
доставки статус обновляется на `sent` (доставлено хотя бы в один канал) или `failed` (не доставлено
ни в один). Если binding `LEADS` не привязан, заявка всё равно доставляется — просто без резервной
копии.

1. Создайте namespace (локально или в панели Cloudflare → Workers & Pages → KV):

   ```bash
   npx wrangler kv namespace create LEADS
   ```

2. Для **Cloudflare Pages**: Settings → Bindings (или Functions → KV namespace bindings) →
   добавьте binding с именем `LEADS` и созданным namespace для Production и Preview. Для почты
   через Cloudflare Email Service добавьте binding `EMAIL` (Send email) и переменную `MAIL_TO`.
3. Задайте секреты `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `MAIL_TO` в настройках Pages.
4. Пересоберите деплой (Cloudflare Pages → Retry deployment): `PUBLIC_*` вшиваются на этапе сборки.

Посмотреть резервную копию: `npx wrangler kv key get --binding=LEADS "<id заявки>"` или в панели
Cloudflare → KV. Записи удаляются автоматически через 90 дней; по запросу пользователя заявку можно
удалить раньше.

После добавления переменных пересоберите деплой (Cloudflare Pages → Retry deployment), потому что `PUBLIC_*` вшиваются на этапе сборки.

## Воркер заявок (`worker/`)

Принимает только `POST application/json`, проверяет CORS по `ALLOWED_ORIGINS`, длины полей, согласие, honeypot и timestamp (от 3 секунд до 2 часов), а также формат контакта под выбранный канал (email, Telegram `@ник`/`t.me/…`, телефон/WhatsApp `+7`). Сначала сохраняет заявку в Cloudflare KV (`LEADS`, TTL 90 дней, статус `pending` → `sent`/`failed`), затем отправляет в Telegram и на почту параллельно (до трёх повторных попыток на канал) и возвращает `{ "ok": true, "stored": true, "delivered": { "telegram": …, "email": … } }`, где `ok` — доставлено хотя бы в один канал. Если канал не настроен или недоступен, заявка остаётся в KV и доставляется через оставшийся канал.

Добавьте binding `LEADS` в `worker/wrangler.toml` (см. закомментированный блок `[[kv_namespaces]]` и команду `npx wrangler kv namespace create LEADS`) и задеплойте воркер.

### 1. Telegram-бот

1. В Telegram откройте [@BotFather](https://t.me/BotFather), отправьте `/newbot`.
2. Придумайте имя и username. BotFather выдаст токен вида `123456789:AA...` — это `TELEGRAM_BOT_TOKEN`.
3. Напишите боту любое сообщение (или добавьте его в нужный чат/канал).
4. Откройте в браузере:
   `https://api.telegram.org/bot<ТОКЕН>/getUpdates`
   Найдите `"chat":{"id":...}` — это `TELEGRAM_CHAT_ID`.
5. Для канала: добавьте бота администратором и используйте id вида `-100...` или `@username` канала.

### 2. Почта

Основной канал — **Cloudflare Email Service**. В `worker/wrangler.toml` подключён binding
`[[send_email]] name = "EMAIL"`, домен `ivaviva.ru` добавлен в Email Sending, а адрес из `MAIL_TO`
(`nazadnem@gmail.com`) подтверждён как destination address. Дополнительные секреты не нужны.

На бесплатном плане Cloudflare отправляет письма только на подтверждённые адреса, поэтому при
смене получателя сначала добавьте и подтвердите его в панели Cloudflare (Email Service →
Destination addresses), затем обновите секрет `MAIL_TO`. Отправитель задаётся переменной
`MAIL_FROM` (по умолчанию `site@ivaviva.ru`).

Если Cloudflare Email Service вернул ошибку, воркер пробует Zoho Mail API — но только когда заданы
все секреты `ZOHO_*`. Пока они не заданы, резервный канал просто пропускается, а заявка всё равно
уходит в Telegram.

#### Резервный канал: Zoho Mail

Нужен аккаунт Zoho Mail с доступом к API.

1. Зайдите на [api-console.zoho.com](https://api-console.zoho.com/) → **Self Client**.
2. Создайте клиент и сгенерируйте код с scope:
   `ZohoMail.messages.CREATE,ZohoMail.accounts.READ`
3. Обменяйте код на refresh token (код живёт около 10 минут):

```bash
curl "https://accounts.zoho.com/oauth/v2/token?grant_type=authorization_code&client_id=CLIENT_ID&client_secret=CLIENT_SECRET&code=CODE&redirect_uri=https://www.zoho.com"
```

4. Получите `ZOHO_ACCOUNT_ID`:

```bash
curl -H "Authorization: Zoho-oauthtoken ACCESS_TOKEN" \
  "https://mail.zoho.com/api/accounts"
```

5. В ответе найдите `accountId` — это `ZOHO_ACCOUNT_ID`.

**Важно про домен.** Пока домен не подтверждён в Zoho, отправляйте письма с адреса на `@zoho.com` и укажите его в `ZOHO_FROM_ADDRESS`. После подтверждения домена можно переключить `ZOHO_FROM_ADDRESS` на адрес вашего домена. Если Zoho не настроен, почта всё равно уходит через Cloudflare Email Service — Zoho нужен только как резерв.

Для европейского дата-центра Zoho используйте `ZOHO_ACCOUNTS_DOMAIN=accounts.zoho.eu` и `ZOHO_MAIL_DOMAIN=mail.zoho.eu`. Для Индии — `.in`.

### 3. Деплой воркера

```bash
cd worker
npx wrangler deploy
```

Секреты:

```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler secret put MAIL_TO
# необязательные секреты резервного канала Zoho:
npx wrangler secret put ZOHO_CLIENT_ID
npx wrangler secret put ZOHO_CLIENT_SECRET
npx wrangler secret put ZOHO_REFRESH_TOKEN
npx wrangler secret put ZOHO_ACCOUNT_ID
npx wrangler secret put ZOHO_FROM_ADDRESS
# необязательно:
npx wrangler secret put TURNSTILE_SECRET
```

Переменные `ALLOWED_ORIGINS` (обязательно), `MAIL_FROM`, `ZOHO_ACCOUNTS_DOMAIN`, `ZOHO_MAIL_DOMAIN` задаются в `wrangler.toml` или в панели Cloudflare. Пока `ALLOWED_ORIGINS` пуст, кросс-origin запросы отклоняются — это защита по умолчанию.

`MAIL_TO` — адрес, на который приходят заявки. `MAIL_FROM` — отправитель писем Cloudflare Email Service. `ZOHO_FROM_ADDRESS` — адрес отправителя в Zoho (только для резервного канала).

## Decap CMS и OAuth (`worker-oauth/`)

Админка: `/admin/`. Конфиг: `public/admin/config.yml`.

- Backend: GitHub, репозиторий `nazadnem-cyber/iva`, ветка `main`.
- Коллекции: `news` (Markdown) и `settings` (правит `src/data/site.json`).
- Загрузки: `public/uploads` → публичный путь `/uploads`.
- Editorial workflow выключен.

### GitHub OAuth App

1. GitHub → Settings → Developer settings → OAuth Apps → **New OAuth App**.
2. Homepage URL — адрес сайта.
3. Authorization callback URL:
   `https://<ваш-oauth-воркер>.workers.dev/callback`
4. Получите `Client ID` и создайте `Client Secret`.

### Деплой OAuth-воркера

```bash
cd worker-oauth
npx wrangler deploy
```

Секреты:

```bash
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
```

Переменная `CMS_ORIGIN` — origin админки, например `https://your-project.pages.dev`. Она используется как fallback при `postMessage`. Если оставить пустой, воркер отправит сообщение с `*`; для продакшена лучше указать точный origin.

После деплоя воркера:

1. Пропишите его URL в `public/admin/config.yml` → `backend.base_url`.
2. Убедитесь, что callback в GitHub OAuth App совпадает с `/callback` этого воркера.
3. Пересоберите и задеплойте сайт.

## Cloudflare Pages

1. Подключите репозиторий к Cloudflare Pages.
2. Framework preset — Astro.
3. Build command — `npm run build`.
4. Build output directory — `dist`.
5. Node version — 22.23.4 или новее.
6. Добавьте переменные `PUBLIC_LEAD_ENDPOINT` и, при необходимости, `PUBLIC_TURNSTILE_SITEKEY`.

Деплой на `main` запускается автоматически. **Не используйте** `wrangler pages deploy` — он создаст отдельный деплой мимо Git.

## GitHub Pages (основной рабочий адрес)

Основной публичный адрес — `https://ivaviva.ru/` (и `https://www.ivaviva.ru/`). Сайт собирается и
публикуется автоматически из `main` workflow `.github/workflows/pages.yml`; домен подключён к
GitHub Pages как custom domain.

- `SITE_URL=https://ivaviva.ru`, `SITE_BASE=/` — canonical, OG-теги, sitemap, `robots.txt` и RSS
  указывают на корень домена.
- DNS в Cloudflare: `A @` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
  `185.199.111.153`; `CNAME www` → `nazadnem-cyber.github.io`. Обе записи **DNS only**
  (серое облако): прокси Cloudflare для этого домена обрывает соединение в российских сетях.
- Заявки: основной путь из браузера — dispatch в `lead-to-telegram.yml` (api.github.com доступен в российских сетях). Workflow сам вызывает воркер `https://api.ivaviva.ru` (Telegram + почта + KV), ретраит Telegram напрямую, а при нулевой доставке падает с ошибкой. Если dispatch недоступен, форма пробует прямой POST в воркер `https://api.ivaviva.ru`. Кастомный домен воркера и `workers.dev` остаются резервными; резервная навигация — на `https://api.ivaviva.ru/send` (или `workers.dev/send`) с редиректом обратно на `https://ivaviva.ru/`.
- `https://nazadnem-cyber.github.io/iva/` — технический адрес проекта; при включённом custom domain
  GitHub перенаправляет его на `https://ivaviva.ru/`.
- Cloudflare Pages (`iva`) продолжает собирать тот же `main`, но домен на него больше не указывает.

Локальная проверка сборки под домен:

```bash
SITE_URL=https://ivaviva.ru SITE_BASE=/ npm run build
```

После деплоя проверяйте: `/`, `/services/`, `/blog/`, `/rss.xml`, `/sitemap-index.xml`,
`/robots.txt`, `/404.html`, `/admin/`.


## Что заменить перед запуском

| Что | Где | На что заменить |
| --- | --- | --- |
| `SITE` | `astro.config.mjs` | Финальный домен сайта |
| `ALLOWED_ORIGINS` | `worker/wrangler.toml` или панель Cloudflare | Домен сайта (и `pages.dev`, если нужен) |
| `CMS_ORIGIN` | `worker-oauth/wrangler.toml` или панель Cloudflare | Origin админки |
| `base_url` | `public/admin/config.yml` | URL задеплоенного OAuth-воркера |
| `PUBLIC_LEAD_ENDPOINT` | Cloudflare Pages → Environment variables | URL задеплоенного воркера заявок |
| Телефон, email, Telegram, WhatsApp | `src/data/site.json` | Реальные контакты |
| ИНН, ОГРНИП, юр. название, адрес | `src/data/site.json` | Реальные реквизиты |
| `privacyUpdated` | `src/data/site.json` | Дата редакции политики |
| `repo`, `branch` | `public/admin/config.yml` | Ваш репозиторий и ветка |
| Имя воркеров | `worker/wrangler.toml`, `worker-oauth/wrangler.toml` | Если хотите другие имена |
| Тексты кейсов и цифры | `src/data/services.ts`, `src/pages/about.astro`, `WhyUs.astro` | Фактические данные |

## Проверка перед публикацией

```bash
npm run build
```

Затем проверьте:

- Главная, `/services/`, `/about/`, `/blog/`, статья, `/contacts/`, `/privacy/`, 404.
- Форму: успешная отправка, ошибка сети, honeypot, обязательное согласие, повторная отправка.
- Режим без `PUBLIC_LEAD_ENDPOINT`: сразу видны мессенджеры, ошибок нет.
- Мобильное меню и переходы через `ClientRouter` — меню, аккордеоны и форма работают после навигации.
- `/admin/` открывается, авторизация через GitHub проходит.
- В консоли нет ошибок, все ссылки живые, нет `lorem ipsum` и следов шаблона.

## Приватность

Форма не использует cookie и `localStorage`, не сохраняет заявки в браузере. Воркер не пишет тело заявки в логи и не хранит его. Данные уходят в Telegram и на почту. Политика на сайте — `/privacy/`, дата редакции берётся из `site.json`.

Промо-механики («Птичка» и «Печенье с предсказанием») хранят в `localStorage`/`sessionStorage` только служебные флаги показа и промокода; в cookie ничего не пишется. У «Печенья с предсказанием» это ключ `iva-fortune-2027-hidden-until`: после открытия печенья шарик скрывается на 24 часа (крестик, закрытие по фону/Escape и переход по кнопке «Получить расчёт»), а затем появляется снова, пока идёт акция. Чтобы шарик не мелькал при повторной загрузке страницы, скрытие применяется ещё в `<head>` до первой отрисовки через класс `html.fortune-hidden`.
