const MAX_BODY_BYTES = 20 * 1024;
const MIN_FORM_AGE_MS = 3 * 1000;
const MAX_FORM_AGE_MS = 2 * 60 * 60 * 1000;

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

function json(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function corsHeaders(origin, allowed) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };

  if (origin && allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }

  return headers;
}

function parseAllowed(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);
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

async function fetchWithTimeout(url, init = {}, ms = 8000) {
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

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;

  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);

  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = await response.json();
    return data.success === true;
  } catch {
    return false;
  }
}

function leadLines(lead, meta = {}) {
  if (meta.kind === 'review') {
    return [
      'Новый отзыв',
      '',
      `Имя: ${lead.name}`,
      `Оценка: ${lead.rating} из 5`,
      `Отзыв: ${lead.message}`,
      `Контакт: ${lead.contact || 'не указан'}`,
      `Страница: ${lead.page || '—'}`,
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
    `Время: ${formatLeadTime(lead.ts)}`,
  ];
}

async function sendTelegram(env, lead, meta = {}) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;

  const lines = leadLines(lead, meta);

  return deliverWithRetries(async () => {
    const response = await fetchWithTimeout(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: lines.join('\n').slice(0, 4000),
          disable_web_page_preview: true,
        }),
      },
      8000,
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

  const response = await fetchWithTimeout(`https://${accountsDomain}/oauth/v2/token?${params.toString()}`, {
    method: 'POST',
  });
  if (!response.ok) return null;
  const data = await response.json();
  return typeof data.access_token === 'string' ? data.access_token : null;
}

async function sendEmail(env, lead, meta = {}) {
  if (!env.MAIL_TO) return false;

  const content = leadLines(lead, meta).join('\n');
  const subject =
    meta.kind === 'review'
      ? `Отзыв с сайта IVA — ${lead.name}`
      : meta.kind === 'brief'
        ? `Бриф с сайта IVA — ${lead.name}`
        : `Заявка с сайта IVA — ${lead.name}`;

  if (env.EMAIL && typeof env.EMAIL.send === 'function') {
    const viaCloudflare = await deliverWithRetries(async () => {
      await env.EMAIL.send({
        to: env.MAIL_TO,
        from: env.MAIL_FROM || 'site@ivaviva.ru',
        subject,
        text: content,
      });
      return true;
    }, 'Cloudflare email');
    if (viaCloudflare) return true;
  }

  if (
    !env.ZOHO_CLIENT_ID ||
    !env.ZOHO_CLIENT_SECRET ||
    !env.ZOHO_REFRESH_TOKEN ||
    !env.ZOHO_ACCOUNT_ID ||
    !env.ZOHO_FROM_ADDRESS
  ) {
    return false;
  }

  const token = await getZohoAccessToken(env).catch(() => null);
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

function formResponse(ok) {
  const html = `<!doctype html><html><body><script>parent.postMessage({source:'iva-lead',ok:${ok ? 'true' : 'false'}},'*');</script></body></html>`;
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

const SITE_BACK = 'https://ivaviva.ru/';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/send') {
      const params = url.searchParams;
      const ts = Number(params.get('ts'));
      const channel = clean(params.get('channel'), 40);
      const lead = {
        name: clean(params.get('name'), 80),
        contact: clean(params.get('contact'), 120),
        service: clean(params.get('service'), 120),
        message: clean(params.get('message'), 2000),
        page: clean(params.get('page'), 300),
        ts,
        channel,
      };
      const valid =
        lead.name.length >= 2 &&
        isValidContactForChannel(channel, lead.contact) &&
        Number.isFinite(ts) &&
        Date.now() - ts <= MAX_FORM_AGE_MS &&
        clean(params.get('company'), 200) === '' &&
        params.get('consent') === 'true';
      let delivered = { telegram: false, email: false };
      if (valid) {
        const id = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const createdAt = new Date().toISOString();
        const record = {
          ...lead,
          id,
          kind: 'lead',
          status: 'pending',
          stored: false,
          delivered,
          createdAt,
          updatedAt: createdAt,
        };
        record.stored = await saveLeadRecord(env, id, record);
        const [telegram, email] = await Promise.all([
          sendTelegram(env, lead, { id, kind: 'lead' }).catch(() => false),
          sendEmail(env, lead, { id, kind: 'lead' }).catch(() => false),
        ]);
        delivered = { telegram, email };
        const ok = telegram || email;
        record.delivered = delivered;
        record.status = ok ? 'sent' : 'failed';
        record.updatedAt = new Date().toISOString();
        if (record.stored) await saveLeadRecord(env, id, record);
      }
      const ok = delivered.telegram || delivered.email;
      if (params.get('format') === 'json') {
        return json({ ok, delivered }, ok ? 200 : 502, { 'Access-Control-Allow-Origin': '*' });
      }
      const location = `${SITE_BACK}?lead=${ok ? 'ok' : 'fail'}#lead`;
      return new Response(null, { status: 302, headers: { Location: location, 'Cache-Control': 'no-store' } });
    }

    const allowed = parseAllowed(env.ALLOWED_ORIGINS);
    const origin = request.headers.get('Origin');
    const cors = corsHeaders(origin, allowed);
    const contentType = request.headers.get('Content-Type') || '';
    const isForm = contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data');
    const respond = (data, status) => (isForm ? formResponse(status === 200 && data.ok === true) : json(data, status, cors));

    if (origin && (allowed.length === 0 || !allowed.includes(origin))) {
      return isForm ? formResponse(false) : json({ ok: false }, 403, cors);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== 'POST') {
      return isForm ? formResponse(false) : json({ ok: false }, 405, { ...cors, Allow: 'POST, OPTIONS' });
    }

    if (!contentType.includes('application/json') && !contentType.includes('text/plain') && !isForm) {
      return json({ ok: false }, 415, cors);
    }

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return respond({ ok: false }, 413);
    }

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
        return respond({ ok: false }, 400);
      }
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return respond({ ok: false }, 400);
    }

    if (clean(payload.company, 200) !== '') {
      return respond({ ok: true }, 200);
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
      if (name.length < 2) return respond({ ok: false }, 400);
      if (message.length < 20) return respond({ ok: false }, 400);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return respond({ ok: false }, 400);
      if (payload.consent !== true) return respond({ ok: false }, 400);
      if (contact && !isValidContact(contact)) return respond({ ok: false }, 400);
    } else {
      if (name.length < 2) return respond({ ok: false }, 400);
      if (!isValidContactForChannel(channel, contact)) return respond({ ok: false }, 400);
      if (payload.consent !== true) return respond({ ok: false }, 400);
    }
    if (!Number.isFinite(ts)) return respond({ ok: false }, 400);
    if (Date.now() - ts > MAX_FORM_AGE_MS) return respond({ ok: false }, 400);
    if (isReview && Date.now() - ts < MIN_FORM_AGE_MS) return respond({ ok: false }, 400);

    const turnstileToken = clean(payload.turnstileToken, 2048);
    const ip = request.headers.get('CF-Connecting-IP') || '';
    const human = await verifyTurnstile(env, turnstileToken, ip);
    if (!human) return respond({ ok: false }, 400);
    if (isReview && !reviewAllowed(ip)) return respond({ ok: false, error: 'rate_limited' }, 429);

    const lead = {
      name,
      contact,
      service,
      message,
      page,
      ts,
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
    const id = clean(payload.id, 80) || `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const meta = { id, kind };
    const createdAt = new Date().toISOString();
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

    // Почта и Telegram идут параллельно; ждём завершения обеих доставок,
    // чтобы успеть записать финальный статус в KV до ответа клиенту.
    const [telegramOk, emailOk] = await Promise.all([
      sendTelegram(env, lead, meta).catch(() => false),
      sendEmail(env, lead, meta).catch(() => false),
    ]);

    const ok = telegramOk || emailOk;
    record.delivered = { telegram: telegramOk, email: emailOk };
    record.status = ok ? 'sent' : 'failed';
    record.updatedAt = new Date().toISOString();
    if (record.stored) await saveLeadRecord(env, id, record);

    return respond(
      { ok, id, stored: record.stored, delivered: { telegram: telegramOk, email: emailOk } },
      ok ? 200 : 502,
    );
  },
};
