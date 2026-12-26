const ALLOWED_ORIGINS = [
  'https://nazadnem-cyber.github.io',
  'https://iva-21y.pages.dev',
  'https://ivaviva.ru',
  'https://www.ivaviva.ru',
  'http://localhost:4321',
];

const MAX_BODY_BYTES = 20 * 1024;
const DELIVERY_TIMEOUT_MS = 8000;
const MIN_FILL_MS = 1500;
const MAX_FILL_MS = 2 * 60 * 60 * 1000;

const seen = new Map();
const SEEN_TTL_MS = 10 * 60 * 1000;

const KV_TTL_SECONDS = 90 * 24 * 60 * 60;
const DELIVERY_RETRIES = 3;
const RETRY_DELAYS_MS = [300, 700, 1200];

const reviewHits = new Map();
const REVIEW_WINDOW_MS = 10 * 60 * 1000;
const REVIEW_MAX_PER_WINDOW = 5;

function reviewAllowed(ip) {
  if (!ip) return true;
  const now = Date.now();
  const entry = reviewHits.get(ip);
  if (!entry || entry.reset <= now) {
    reviewHits.set(ip, { count: 1, reset: now + REVIEW_WINDOW_MS });
    return true;
  }
  if (entry.count >= REVIEW_MAX_PER_WINDOW) return false;
  entry.count += 1;
  return true;
}

function cleanupSeen(now) {
  for (const [id, entry] of seen) {
    if (!entry || entry.expires <= now) seen.delete(id);
  }
}

function recentDelivery(key) {
  if (!key) return null;
  const now = Date.now();
  cleanupSeen(now);
  const hit = seen.get(key);
  return hit && hit.expires > now ? hit.delivered : null;
}

function rememberDelivery(key, delivered) {
  if (!key) return;
  seen.set(key, { expires: Date.now() + SEEN_TTL_MS, delivered });
}

function json(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function corsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

const EKB_OFFSET_MS = 5 * 60 * 60 * 1000;

function formatLeadTime(value) {
  const time = new Date(Number(value));
  if (!Number.isFinite(time.getTime())) return '—';
  const local = new Date(time.getTime() + EKB_OFFSET_MS);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(local.getUTCDate())}.${pad(local.getUTCMonth() + 1)}.${local.getUTCFullYear()} ${pad(local.getUTCHours())}:${pad(local.getUTCMinutes())} (Екатеринбург, GMT+5)`;
}

async function fetchWithTimeout(url, init = {}, ms = DELIVERY_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function deliverWithRetries(send, label) {
  let lastError = null;
  for (let attempt = 0; attempt <= DELIVERY_RETRIES; attempt++) {
    try {
      if (await send()) return true;
    } catch (error) {
      lastError = error;
    }
    if (attempt < DELIVERY_RETRIES) {
      await sleep(RETRY_DELAYS_MS[attempt] ?? 1000);
    }
  }
  if (lastError) {
    console.error(`${label} failed:`, lastError?.code || lastError?.message || String(lastError));
  }
  return false;
}

async function saveLeadRecord(env, id, record) {
  if (!env.LEADS || typeof env.LEADS.put !== 'function') return false;
  try {
    await env.LEADS.put(id, JSON.stringify(record), { expirationTtl: KV_TTL_SECONDS });
    return true;
  } catch (error) {
    console.error('LEADS KV put failed:', error?.message || String(error));
    return false;
  }
}

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;

  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);

  try {
    const response = await fetchWithTimeout(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      { method: 'POST', body },
      5000,
    );
    const data = await response.json();
    return data.success === true;
  } catch {
    return false;
  }
}

function isValidContact(value) {
  const raw = value.trim();
  if (!raw || raw.length > 120) return false;
  if (/^@[a-zA-Z0-9_]{3,32}$/.test(raw)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)) return true;

  const digits = raw.replace(/\D/g, '');
  return /^[+]?[\d\s().-]{10,25}$/.test(raw) && digits.length >= 10 && digits.length <= 15;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidTelegram(value) {
  const raw = value.trim();
  return (
    /^@[a-zA-Z0-9_]{3,32}$/.test(raw) ||
    /^(?:https?:\/\/)?(?:www\.)?t\.me\/[a-zA-Z0-9_]{3,32}\/?$/i.test(raw)
  );
}

function isValidPhone(value) {
  const raw = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(raw)) return false;
  const digits = raw.replace(/\D/g, '');
  return digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'));
}

function isValidContactForChannel(channel, value) {
  const raw = value.trim();
  if (!raw || raw.length > 120) return false;
  if (channel === 'email') return isValidEmail(raw);
  if (channel === 'telegram') return isValidTelegram(raw);
  if (channel === 'phone' || channel === 'whatsapp') return isValidPhone(raw);
  return isValidContact(raw);
}

const CHANNEL_LABELS = {
  email: 'Email',
  telegram: 'Telegram',
  phone: 'Телефон',
  whatsapp: 'WhatsApp',
};

function leadLines(lead, meta) {
  if (meta.kind === 'review') {
    return [
      'Новый отзыв',
      '',
      `Имя: ${lead.name}`,
      `Оценка: ${lead.rating} из 5`,
      `Отзыв: ${lead.message}`,
      `Контакт: ${lead.contact || 'не указан'}`,
      `Страница: ${lead.page || '—'}`,
      `ID отзыва: ${meta.id}`,
      `Время: ${formatLeadTime(lead.ts)}`,
    ];
  }

  const details = [];
  if (lead.segment === 'private') details.push('Сегмент: частным клиентам');
  else if (lead.segment === 'business') details.push('Сегмент: бизнесу');
  if (lead.scale) details.push(`Масштаб: ${lead.scale}`);
  if (lead.site) details.push(`Сайт: ${lead.site}`);
  if (lead.budget) details.push(`Бюджет: ${lead.budget}`);
  if (lead.deadline) details.push(`Желаемые сроки: ${lead.deadline}`);
  if (lead.hasBrand) details.push(`Логотип/фирстиль: ${lead.hasBrand}`);
  if (lead.references) details.push(`Референсы: ${lead.references}`);
  if (lead.socialLinks) details.push(`Соцсети и кабинеты: ${lead.socialLinks}`);
  if (lead.format) details.push(`Формат: ${lead.format}`);
  if (lead.district) details.push(`Район: ${lead.district}`);
  if (lead.urgency) details.push(`Срочность: ${lead.urgency}`);
  if (lead.channel) details.push(`Канал ответа: ${CHANNEL_LABELS[lead.channel] || lead.channel}`);

  return [
    meta.kind === 'brief' ? 'Новая заявка с брифа IVA' : 'Новая заявка с сайта IVA',
    '',
    `Имя: ${lead.name}`,
    `Контакт: ${lead.contact}`,
    `Услуга: ${lead.service || 'не выбрана'}`,
    ...details,
    `Сообщение: ${lead.message || '—'}`,
    `Страница: ${lead.page || '—'}`,
    `ID заявки: ${meta.id}`,
    `Время: ${formatLeadTime(lead.ts)}`,
  ];
}

async function sendTelegram(env, lead, meta) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;

  const text = leadLines(lead, meta).join('\n').slice(0, 4000);

  return deliverWithRetries(async () => {
    const response = await fetchWithTimeout(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          disable_web_page_preview: true,
        }),
      },
    );
    if (!response.ok) return false;
    const data = await response.json().catch(() => null);
    return Boolean(data && data.ok === true);
  }, 'Telegram');
}

async function getZohoAccessToken(env) {
  const accountsDomain = env.ZOHO_ACCOUNTS_DOMAIN || 'accounts.zoho.com';
  const params = new URLSearchParams({
    refresh_token: env.ZOHO_REFRESH_TOKEN,
    client_id: env.ZOHO_CLIENT_ID,
    client_secret: env.ZOHO_CLIENT_SECRET,
    grant_type: 'refresh_token',
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetchWithTimeout(
        `https://${accountsDomain}/oauth/v2/token?${params.toString()}`,
        { method: 'POST' },
      );
      if (response.ok) {
        const data = await response.json();
        if (typeof data.access_token === 'string') return data.access_token;
      }
    } catch {
    }
  }

  return null;
}

async function sendEmailViaCloudflare(env, subject, content) {
  if (!env.EMAIL || typeof env.EMAIL.send !== 'function' || !env.MAIL_TO) return false;

  return deliverWithRetries(async () => {
    await env.EMAIL.send({
      to: env.MAIL_TO,
      from: env.MAIL_FROM || 'site@ivaviva.ru',
      subject,
      text: content,
    });
    return true;
  }, 'Cloudflare email');
}

async function sendEmailViaZoho(env, subject, content) {
  if (
    !env.ZOHO_CLIENT_ID ||
    !env.ZOHO_CLIENT_SECRET ||
    !env.ZOHO_REFRESH_TOKEN ||
    !env.ZOHO_ACCOUNT_ID ||
    !env.ZOHO_FROM_ADDRESS ||
    !env.MAIL_TO
  ) {
    return false;
  }

  const token = await getZohoAccessToken(env);
  if (!token) return false;

  const mailDomain = env.ZOHO_MAIL_DOMAIN || 'mail.zoho.com';

  return deliverWithRetries(async () => {
    const response = await fetchWithTimeout(
      `https://${mailDomain}/api/accounts/${encodeURIComponent(env.ZOHO_ACCOUNT_ID)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Zoho-oauthtoken ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromAddress: env.ZOHO_FROM_ADDRESS,
          toAddress: env.MAIL_TO,
          subject,
          content,
          mailFormat: 'plaintext',
        }),
      },
    );
    if (!response.ok) return false;
    const data = await response.json().catch(() => null);
    return Boolean(data && (data.status?.code === 200 || data.data));
  }, 'Zoho email');
}

async function sendEmail(env, lead, meta) {
  if (!env.MAIL_TO) return false;

  const content = leadLines(lead, meta).join('\n');
  const subject =
    meta.kind === 'review'
      ? `Отзыв с сайта IVA — ${lead.name}`
      : meta.kind === 'brief'
        ? `Бриф с сайта IVA — ${lead.name}`
        : `Заявка с сайта IVA — ${lead.name}`;

  const viaCloudflare = await sendEmailViaCloudflare(env, subject, content).catch(() => false);
  if (viaCloudflare) return true;

  return sendEmailViaZoho(env, subject, content).catch(() => false);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const origin = request.headers.get('Origin') || '';
  const cors = corsHeaders(origin);

  if (origin && !ALLOWED_ORIGINS.includes(origin)) {
    return json({ ok: false }, 403, cors);
  }

  const contentType = request.headers.get('Content-Type') || '';
  const isForm =
    contentType.includes('application/x-www-form-urlencoded') ||
    contentType.includes('multipart/form-data');
  const isJson = contentType.includes('application/json') || contentType.includes('text/plain');

  if (!isForm && !isJson) {
    return json({ ok: false, error: 'unsupported_content_type' }, 415, cors);
  }

  let raw;
  try {
    raw = await request.text();
  } catch {
    return json({ ok: false }, 400, cors);
  }
  if (raw.length > MAX_BODY_BYTES) return json({ ok: false }, 413, cors);

  let payload;
  if (isForm) {
    const params = new URLSearchParams(raw);
    payload = Object.fromEntries(params.entries());
    payload.consent = payload.consent === 'true';
    payload.ts = Number(payload.ts);
  } else {
    try {
      payload = JSON.parse(raw);
    } catch {
      return json({ ok: false }, 400, cors);
    }
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return json({ ok: false }, 400, cors);
  }

  if (clean(payload.company, 200) !== '') {
    return json({ ok: true, delivered: { telegram: false, email: false } }, 200, cors);
  }

  const kind = payload.kind === 'brief' ? 'brief' : payload.kind === 'review' ? 'review' : 'lead';
  const isReview = kind === 'review';
  const name = clean(payload.name, 80);
  const contact = clean(payload.contact, 120);
  const service = clean(payload.service, 120);
  const message = clean(payload.message, isReview ? 1500 : 2000);
  const page = clean(payload.page, 300);
  const ts = Number(payload.ts);
  const rating = Number(payload.rating);
  const channel = clean(payload.channel, 40);

  if (isReview) {
    if (
      name.length < 2 ||
      message.length < 20 ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      payload.consent !== true ||
      (contact !== '' && !isValidContact(contact))
    ) {
      return json({ ok: false, error: 'validation' }, 400, cors);
    }
  } else if (
    name.length < 2 ||
    payload.consent !== true ||
    !isValidContactForChannel(channel, contact)
  ) {
    return json({ ok: false, error: 'validation' }, 400, cors);
  }

  const now = Date.now();
  if (!Number.isFinite(ts) || ts > now + 60_000 || now - ts < MIN_FILL_MS || now - ts > MAX_FILL_MS) {
    return json({ ok: false, error: 'timing' }, 400, cors);
  }

  const ip =
    request.headers.get('CF-Connecting-IP') ||
    (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim();
  if (isReview && !reviewAllowed(ip)) {
    return json({ ok: false, error: 'rate_limited' }, 429, cors);
  }

  const turnstileToken = clean(payload.turnstileToken, 2048);
  if (isReview && turnstileToken && !(await verifyTurnstile(env, turnstileToken, ip))) {
    return json({ ok: false, error: 'turnstile' }, 400, cors);
  }

  const headerId = request.headers.get('Idempotency-Key') || '';
  const id = clean(headerId || payload.id, 80) || `lead-${now}-${Math.random().toString(36).slice(2, 8)}`;
  const duplicate = recentDelivery(id);
  if (duplicate) {
    return json({ ok: true, duplicate: true, id, delivered: duplicate }, 200, cors);
  }

  const lead = {
    name,
    contact,
    service,
    message,
    page,
    ts: Number.isFinite(ts) ? ts : now,
    rating: Number.isInteger(rating) ? rating : 0,
    segment: clean(payload.segment, 20),
    scale: clean(payload.scale, 120),
    site: clean(payload.site, 200),
    budget: clean(payload.budget, 120),
    deadline: clean(payload.deadline, 120),
    hasBrand: clean(payload.hasBrand, 60),
    references: clean(payload.references, 400),
    socialLinks: clean(payload.socialLinks, 400),
    format: clean(payload.format, 120),
    district: clean(payload.district, 120),
    urgency: clean(payload.urgency, 120),
    channel,
  };
  const meta = { id, kind };

  const createdAt = new Date(now).toISOString();
  const record = {
    ...lead,
    id,
    kind,
    status: 'pending',
    stored: false,
    delivered: { telegram: false, email: false },
    createdAt,
    updatedAt: createdAt,
  };
  record.stored = await saveLeadRecord(env, id, record);

  const [telegram, email] = await Promise.all([
    sendTelegram(env, lead, meta).catch(() => false),
    sendEmail(env, lead, meta).catch(() => false),
  ]);

  const ok = telegram || email;
  record.delivered = { telegram, email };
  record.status = ok ? 'sent' : 'failed';
  record.updatedAt = new Date().toISOString();
  if (record.stored) {
    await saveLeadRecord(env, id, record);
  }

  if (ok) rememberDelivery(id, { telegram, email });
  return json(
    {
      ok,
      id,
      stored: record.stored,
      delivered: { telegram, email },
      ...(ok ? {} : { error: 'delivery_failed' }),
    },
    ok ? 200 : 502,
    cors,
  );
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(context.request.headers.get('Origin') || ''),
  });
}
