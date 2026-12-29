import { FORTUNE_BUSINESS, FORTUNE_PRIVATE, FORTUNE_PROMO_ENDS_AT } from '../data/fortune';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    },
  ) => string;
  reset: (widgetId?: string) => void;
}

interface IvaWindow extends Window {
  __ivaBooted?: boolean;
  __ivaTurnstilePromise?: Promise<void>;
  turnstile?: TurnstileApi;
}

const ivaWindow = window as IvaWindow;

const METRIKA_ID = (import.meta.env.PUBLIC_YANDEX_METRIKA_ID ?? import.meta.env.PUBLIC_YANDEX_METRICA_ID ?? '').trim();
let metrikaFirstPage = true;

interface YmWindow extends Window {
  ym?: (...args: unknown[]) => void;
}

function reachGoal(goal: string): void {
  if (!METRIKA_ID) return;
  const ym = (window as YmWindow).ym;
  if (typeof ym !== 'function') return;
  ym(Number(METRIKA_ID), 'reachGoal', goal);
}

function trackMetrikaPageview(): void {
  if (!METRIKA_ID) return;
  const ym = (window as YmWindow).ym;
  if (typeof ym !== 'function') return;

  if (metrikaFirstPage) {
    metrikaFirstPage = false;
    return;
  }

  ym(Number(METRIKA_ID), 'hit', window.location.href, { title: document.title });
}

// Клики по WhatsApp, телефону, e-mail и мессенджерам отлавливают автоцели Метрики
// (trackLinks включён в init). Здесь — только досылка хитов при переходах ClientRouter.
function initAnalytics(): void {
  if (!METRIKA_ID) return;

  trackMetrikaPageview();
}

function initCaseSlider(signal: AbortSignal): void {
  document.querySelectorAll<HTMLElement>('[data-case-slider]').forEach((slider) => {
    const track = slider.querySelector<HTMLElement>('[data-case-slider-track]');
    const slides = Array.from(slider.querySelectorAll<HTMLElement>('[data-case-slide]'));
    if (!track || slides.length < 2) return;

    const prev = slider.querySelector<HTMLButtonElement>('[data-case-slider-prev]');
    const next = slider.querySelector<HTMLButtonElement>('[data-case-slider-next]');
    const dots = Array.from(slider.querySelectorAll<HTMLButtonElement>('[data-case-slider-dot]'));
    const count = slider.querySelector<HTMLElement>('[data-case-slider-count]');
    let index = 0;
    let raf = 0;

    const setActive = (nextIndex: number): void => {
      index = Math.max(0, Math.min(slides.length - 1, nextIndex));
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', active ? 'true' : 'false');
      });
      if (count) count.textContent = `${index + 1} / ${slides.length}`;
    };

    const goTo = (nextIndex: number): void => {
      const target = (nextIndex + slides.length) % slides.length;
      track.scrollTo({
        left: slides[target].offsetLeft,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
      setActive(target);
    };

    prev?.addEventListener('click', () => goTo(index - 1), { signal });
    next?.addEventListener('click', () => goTo(index + 1), { signal });
    dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i), { signal }));

    track.addEventListener(
      'scroll',
      () => {
        window.cancelAnimationFrame(raf);
        raf = window.requestAnimationFrame(() => {
          const center = track.scrollLeft + track.clientWidth / 2;
          let closest = 0;
          let minDistance = Number.POSITIVE_INFINITY;
          slides.forEach((slide, i) => {
            const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
            const distance = Math.abs(slideCenter - center);
            if (distance < minDistance) {
              minDistance = distance;
              closest = i;
            }
          });
          setActive(closest);
        });
      },
      { passive: true, signal },
    );

    track.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          goTo(index - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          goTo(index + 1);
        }
      },
      { signal },
    );

    signal.addEventListener('abort', () => window.cancelAnimationFrame(raf), { once: true });
    setActive(0);
  });
}

let controller: AbortController | null = null;
let revealObserver: IntersectionObserver | null = null;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function init(): void {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;

  initHeader(signal);
  initPupil(signal);
  initMobileMenu(signal);
  initMessengerWidget(signal);
  initUrgentWidget(signal);
  initScrollTop(signal);
  initHummingbird(signal);
  initFortuneCookie(signal);
  initSnow(signal);
  initHeroPause(signal);
  initReveal();
  initAccordions(signal);
  initForms(signal);
  initQuiz(signal);
  initCaseSlider(signal);
  initAnalytics();
  handleLeadRedirect();
  scrollToHash(signal);
}

function initHeader(signal: AbortSignal): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  const update = (): void => {
    header.dataset.scrolled = window.scrollY > 8 ? 'true' : 'false';
  };

  update();
  window.addEventListener('scroll', update, { passive: true, signal });
}

function initPupil(signal: AbortSignal): void {
  const pupils = document.querySelectorAll<SVGCircleElement>('.brand-pupil');
  if (pupils.length === 0) return;
  window.addEventListener(
    'pointermove',
    (event) => {
      if (prefersReducedMotion()) return;
      const x = ((event.clientX / window.innerWidth) * 2 - 1) * 20;
      const y = ((event.clientY / window.innerHeight) * 2 - 1) * 16;
      pupils.forEach((pupil) => {
        pupil.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
    },
    { passive: true, signal },
  );
}

function initMobileMenu(signal: AbortSignal): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!header || !menu || !toggle) return;

  const setOpen = (open: boolean): void => {
    menu.dataset.open = String(open);
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    header.dataset.open = String(open);
    document.documentElement.classList.toggle('menu-open', open);

    if (open) {
      menu.removeAttribute('inert');
    } else {
      menu.setAttribute('inert', '');
    }
  };

  setOpen(false);

  toggle.addEventListener(
    'click',
    () => {
      setOpen(menu.dataset.open !== 'true');
    },
    { signal },
  );

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false), { signal });
  });

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && menu.dataset.open === 'true') {
        setOpen(false);
        toggle.focus();
      }
    },
    { signal },
  );

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 960 && menu.dataset.open === 'true') {
        setOpen(false);
      }
    },
    { signal },
  );
}

function initMessengerWidget(signal: AbortSignal): void {
  const widget = document.querySelector<HTMLElement>('[data-widget]');
  const panel = widget?.querySelector<HTMLElement>('[data-widget-panel]');
  const toggle = widget?.querySelector<HTMLButtonElement>('[data-widget-toggle]');
  if (!widget || !panel || !toggle) return;

  const setOpen = (open: boolean): void => {
    panel.dataset.open = String(open);
    panel.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));

    if (open) {
      panel.removeAttribute('inert');
    } else {
      panel.setAttribute('inert', '');
    }
  };

  setOpen(false);

  toggle.addEventListener('click', () => setOpen(panel.dataset.open !== 'true'), { signal });

  document.addEventListener(
    'click',
    (event) => {
      if (panel.dataset.open !== 'true') return;
      const target = event.target;
      if (target instanceof Node && !widget.contains(target)) {
        setOpen(false);
      }
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && panel.dataset.open === 'true') {
        setOpen(false);
        toggle.focus();
      }
    },
    { signal },
  );
}

const AUDIENCE_STORAGE_KEY = 'iva-audience-private';

function initUrgentWidget(signal: AbortSignal): void {
  const widget = document.querySelector<HTMLElement>('[data-urgent-widget]');
  if (!widget) return;

  const mode = widget.dataset.mode === 'if-private' ? 'if-private' : 'always';
  let privateContext = mode === 'always';

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('audience') === 'private') {
      privateContext = true;
      window.sessionStorage.setItem(AUDIENCE_STORAGE_KEY, '1');
    } else if (window.sessionStorage.getItem(AUDIENCE_STORAGE_KEY) === '1') {
      privateContext = true;
    }
  } catch {
    // sessionStorage может быть недоступен — работаем без него
  }

  if (!privateContext && document.referrer) {
    try {
      const referrer = new URL(document.referrer);
      if (referrer.origin === window.location.origin && /\/private\/?$/.test(referrer.pathname)) {
        privateContext = true;
      }
    } catch {
      // ignore
    }
  }

  if (mode === 'always') {
    privateContext = true;
    try {
      window.sessionStorage.setItem(AUDIENCE_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  }

  const show = mode === 'always' || privateContext;
  widget.dataset.show = String(show);
  document.body.classList.toggle('has-urgent', show);
  signal.addEventListener('abort', () => document.body.classList.remove('has-urgent'), { once: true });

  if (!show) return;

  const panel = widget.querySelector<HTMLElement>('[data-urgent-panel]');
  const toggle = widget.querySelector<HTMLButtonElement>('[data-urgent-toggle]');
  if (!panel || !toggle) return;

  const setOpen = (open: boolean): void => {
    panel.dataset.open = String(open);
    panel.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.removeAttribute('inert');
    } else {
      panel.setAttribute('inert', '');
    }
  };

  setOpen(false);

  toggle.addEventListener(
    'click',
    () => {
      const open = panel.dataset.open !== 'true';
      setOpen(open);
      if (open) reachGoal('urgent_widget_open');
    },
    { signal },
  );

  document.addEventListener(
    'click',
    (event) => {
      if (panel.dataset.open !== 'true') return;
      const target = event.target;
      if (target instanceof Node && !widget.contains(target)) setOpen(false);
    },
    { signal },
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && panel.dataset.open === 'true') {
        setOpen(false);
        toggle.focus();
      }
    },
    { signal },
  );

  widget.querySelectorAll<HTMLAnchorElement>('[data-urgent-lead]').forEach((link) => {
    link.addEventListener(
      'click',
      () => {
        setOpen(false);
        reachGoal('urgent_call_click');
      },
      { signal },
    );
  });
}

interface QuizResultData {
  slug: string;
  audience: string;
  title: string;
  priceFrom: string;
  url: string;
}

function initQuiz(signal: AbortSignal): void {
  document.querySelectorAll<HTMLElement>('[data-quiz]').forEach((root) => {
    let results: Record<string, QuizResultData> = {};
    try {
      results = JSON.parse(root.dataset.quizResults ?? '{}') as Record<string, QuizResultData>;
    } catch {
      results = {};
    }

    const answers: Record<string, string> = {};
    const questionTitles: Record<string, string> = {};
    const optionLabels: Record<string, Record<string, string>> = {};

    root.querySelectorAll<HTMLElement>('[data-quiz-question]').forEach((question) => {
      const id = question.dataset.quizQuestion ?? '';
      if (!id) return;
      questionTitles[id] = question.querySelector<HTMLElement>('[data-quiz-title]')?.textContent?.trim() ?? id;
      optionLabels[id] = {};
      question.querySelectorAll<HTMLInputElement>('[data-quiz-option]').forEach((input) => {
        optionLabels[id][input.value] = input.closest('label')?.textContent?.replace(/\s+/g, ' ').trim() ?? input.value;
      });
    });

    const result = root.querySelector<HTMLElement>('[data-quiz-result]');
    const titleEl = root.querySelector<HTMLElement>('[data-quiz-result-title]');
    const priceEl = root.querySelector<HTMLElement>('[data-quiz-result-price]');
    const noteEl = root.querySelector<HTMLElement>('[data-quiz-result-note]');
    const serviceLink = root.querySelector<HTMLAnchorElement>('[data-quiz-service-link]');
    const sendBtn = root.querySelector<HTMLButtonElement>('[data-quiz-send]');
    const hintEl = root.querySelector<HTMLElement>('[data-quiz-send-hint]');
    const waUrl = root.dataset.whatsappUrl ?? '';
    const form = root.querySelector<HTMLFormElement>('[data-quiz-form]');
    const formBody = form?.querySelector<HTMLElement>('[data-quiz-form-body]');
    const successPanel = form?.querySelector<HTMLElement>('[data-quiz-success]');
    const errorPanel = form?.querySelector<HTMLElement>('[data-quiz-error]');
    const submitBtn = form?.querySelector<HTMLButtonElement>('[data-quiz-submit]');
    const submitLabel = form?.querySelector<HTMLElement>('[data-quiz-submit-label]');
    const tsInput = form?.querySelector<HTMLInputElement>('[name="ts"]');
    const pageInput = form?.querySelector<HTMLInputElement>('[name="page"]');
    const tokenInput = form?.querySelector<HTMLInputElement>('[name="turnstileToken"]');
    if (tsInput) tsInput.value = String(Date.now());

    let completedFired = false;
    let sendTracked = false;

    const currentMatch = (): QuizResultData | undefined => results[`${answers.need}:${answers.segment}`];

    const trackQuizSend = (): void => {
      if (sendTracked) return;
      sendTracked = true;
      reachGoal('quiz_send');
    };

    const answerLines = (): string[] => {
      const lines = Object.keys(questionTitles).map(
        (id) => `${questionTitles[id]}: ${optionLabels[id]?.[answers[id]] ?? answers[id] ?? '—'}`,
      );
      const match = currentMatch();
      if (match) lines.push(`Ориентир: ${match.title} — от ${match.priceFrom}`);
      return lines;
    };

    const whatsappText = (): string =>
      [
        'Здравствуйте! Нужен точный расчёт. Ответы из квиза на сайте IVA:',
        ...answerLines(),
        `Страница: ${window.location.pathname}`,
      ].join('\n');

    const openWhatsApp = (text: string): void => {
      if (!waUrl) return;
      const link = document.createElement('a');
      link.href = `${waUrl}?text=${encodeURIComponent(text)}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    };

    const showQuizError = (text: string): void => {
      if (!errorPanel) return;
      const errorText = errorPanel.querySelector<HTMLElement>('[data-quiz-error-text]');
      if (errorText) errorText.textContent = text;
      errorPanel.hidden = false;
      errorPanel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
    };

    const setQuizLoading = (loading: boolean): void => {
      if (!form) return;
      form.dataset.state = loading ? 'loading' : 'idle';
      if (submitBtn) {
        submitBtn.disabled = loading;
        submitBtn.setAttribute('aria-busy', String(loading));
      }
      if (submitLabel) submitLabel.textContent = loading ? 'Отправляем…' : 'Получить точный расчёт';
    };

    const update = (): void => {
      const questionIds = Object.keys(questionTitles);
      const completed = questionIds.length > 0 && questionIds.every((id) => Boolean(answers[id]));
      if (!result) return;

      if (!completed) {
        result.hidden = true;
        return;
      }

      const match = currentMatch();
      if (titleEl) titleEl.textContent = match ? match.title : 'Рассчитаем индивидуально';
      if (priceEl) {
        priceEl.textContent = match ? `от ${match.priceFrom}` : 'Стоимость зависит от задачи';
      }
      if (noteEl) {
        noteEl.textContent = match
          ? 'Ориентир по каталогу. Точную смету зафиксируем после короткого брифа — до старта работ.'
          : 'Подберём решение под задачу и назовём вилку стоимости после короткого разговора.';
      }
      if (serviceLink) {
        if (match) {
          serviceLink.href = match.url;
          serviceLink.hidden = false;
        } else {
          serviceLink.hidden = true;
        }
      }

      const wasHidden = result.hidden;
      result.hidden = false;
      if (wasHidden && !completedFired) {
        completedFired = true;
        reachGoal('quiz_completed');
        if (form) initTurnstile(form);
      }
    };

    root.addEventListener(
      'change',
      (event) => {
        const field = event.target;
        if (!(field instanceof HTMLInputElement) || !field.matches('[data-quiz-option]')) return;
        const question = field.closest<HTMLElement>('[data-quiz-question]');
        const id = question?.dataset.quizQuestion ?? '';
        if (!id || !field.checked) return;
        answers[id] = field.value;
        update();
      },
      { signal },
    );

    const submitQuizLead = async (): Promise<void> => {
      if (!form || form.dataset.state === 'loading') return;

      const nameInput = form.querySelector<HTMLInputElement>('[name="name"]');
      const contactInput = form.querySelector<HTMLInputElement>('[name="contact"]');
      const consentInput = form.querySelector<HTMLInputElement>('[name="consent"]');
      // Скрытое поле-ловушка может заполнить автозаполнение браузера — не отправляем его значение.
      const honeypot = form.querySelector<HTMLInputElement>('[name="company"]');
      if (honeypot) honeypot.value = '';

      let valid = true;
      const nameValue = nameInput?.value.trim() ?? '';
      if (nameValue.length < 2) {
        setFieldError(form, 'name', 'Напишите, как к вам обращаться');
        valid = false;
      } else if (nameValue.length > 80) {
        setFieldError(form, 'name', 'Слишком длинное имя — до 80 символов');
        valid = false;
      } else {
        setFieldError(form, 'name', '');
      }

      const contactMessage = contactError('', contactInput?.value ?? '');
      if (contactMessage) {
        setFieldError(form, 'contact', contactMessage);
        valid = false;
      } else {
        setFieldError(form, 'contact', '');
      }

      if (!consentInput?.checked) {
        setFieldError(form, 'consent', 'Без согласия мы не можем принять заявку');
        valid = false;
      } else {
        setFieldError(form, 'consent', '');
      }

      if (!valid) {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus({ preventScroll: false });
        return;
      }

      if (errorPanel) errorPanel.hidden = true;

      refreshFillStart(form);
      if (pageInput) pageInput.value = `${window.location.pathname}${window.location.search}`;

      if (form.dataset.turnstileSitekey && tokenInput && !tokenInput.value) {
        showQuizError('Подтвердите, что вы не робот, и попробуйте снова.');
        return;
      }

      const match = currentMatch();
      const payload: Record<string, unknown> = {
        id: leadIdFor(form, 'quiz'),
        kind: 'lead',
        name: nameValue,
        contact: contactInput?.value.trim() ?? '',
        service: match ? match.title : 'Онлайн-расчёт по квизу',
        serviceSlug: match?.slug ?? '',
        segment: 'business',
        message: ['Ответы из квиза на сайте IVA:', ...answerLines()].join('\n'),
        consent: true,
        company: '',
        ts: Number(tsInput?.value ?? 0),
        page: pageInput?.value ?? window.location.pathname,
        turnstileToken: tokenInput?.value ?? '',
      };

      if (leadEndpoints(form).length === 0 && !GITHUB_TOKEN) {
        const text = whatsappText();
        void copyText(text);
        trackQuizSend();
        if (hintEl) {
          hintEl.textContent =
            'Онлайн-отправка недоступна. Ответы скопированы в буфер — вставьте их в WhatsApp или Telegram.';
        }
        openWhatsApp(text);
        return;
      }

      setQuizLoading(true);
      const delivery = await deliverLead(form, payload);
      setQuizLoading(false);

      if (delivery.ok) {
        trackQuizSend();
        if (formBody) formBody.hidden = true;
        const composition = form.querySelector<HTMLElement>('[data-quiz-success-composition]');
        if (composition) composition.textContent = match ? match.title : 'Онлайн-расчёт';
        const deliveryEl = form.querySelector<HTMLElement>('[data-quiz-success-delivery]');
        if (deliveryEl) deliveryEl.textContent = deliveryLabel(delivery.delivered);
        if (successPanel) {
          successPanel.hidden = false;
          successPanel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
          successPanel.focus({ preventScroll: true });
        }
        return;
      }

      const text = whatsappText();
      const copied = await copyText(text);
      showQuizError(
        copied
          ? 'Сервер не подтвердил отправку. Ответы скопированы в буфер — отправьте их в WhatsApp или Telegram, чтобы мы получили заявку.'
          : 'Сервер не подтвердил отправку. Нажмите «Отправить ответы в WhatsApp» — ответы скопируются в буфер.',
      );
    };

    form?.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        void submitQuizLead();
      },
      { signal },
    );

    sendBtn?.addEventListener(
      'click',
      () => {
        const text = whatsappText();
        void copyText(text);
        trackQuizSend();
        if (hintEl) {
          hintEl.textContent =
            'Ответы скопированы в буфер обмена. Если WhatsApp не открылся — вставьте текст в чат вручную.';
        }
        openWhatsApp(text);
      },
      { signal },
    );
  });
}

function initScrollTop(signal: AbortSignal): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-scroll-top]');
  const button = buttons[0];

  buttons.forEach((extra, index) => {
    if (index > 0) extra.remove();
  });

  if (!button) return;

  const update = (): void => {
    button.dataset.visible = window.scrollY > 300 ? 'true' : 'false';
  };

  update();
  window.addEventListener('scroll', update, { passive: true, signal });
  button.addEventListener(
    'click',
    () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    { signal },
  );

  const footer = document.querySelector<HTMLElement>('footer.site-footer');
  if (footer && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        button.dataset.inFooter = String(entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(footer);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  }
}

const HUMMINGBIRD_PROMO = 'КОЛИБРИ';
const HUMMINGBIRD_PROMO_FLAG = 'iva-hummingbird-promo';
const HUMMINGBIRD_TOAST_FLAG = 'iva-hummingbird-toast';
const HUMMINGBIRD_CAUGHT_FLAG = 'iva-hummingbird-caught';

function applyHummingbirdPromo(): void {
  document.querySelectorAll<HTMLTextAreaElement>('[data-lead-form] textarea[name="message"]').forEach((field) => {
    if (field.value.includes(HUMMINGBIRD_PROMO)) return;
    const current = field.value.trim();
    field.value = current ? `${current}\nПромокод: ${HUMMINGBIRD_PROMO}` : `Промокод: ${HUMMINGBIRD_PROMO}`;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

async function copyHummingbirdPromo(): Promise<void> {
  try {
    await navigator.clipboard.writeText(HUMMINGBIRD_PROMO);
    return;
  } catch {
    const helper = document.createElement('textarea');
    helper.value = HUMMINGBIRD_PROMO;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }
}

function initHummingbird(signal: AbortSignal): void {
  const bird = document.querySelector<HTMLButtonElement>('[data-hummingbird]');
  const modal = document.querySelector<HTMLElement>('[data-hummingbird-modal]');
  const toast = document.querySelector<HTMLElement>('[data-hummingbird-toast]');
  const claim = modal?.querySelector<HTMLAnchorElement>('[data-hummingbird-claim]') ?? null;
  if (!bird || !modal) return;

  let caught = false;
  try {
    caught = window.localStorage.getItem(HUMMINGBIRD_CAUGHT_FLAG) === '1';
  } catch {
    caught = false;
  }
  if (caught) {
    bird.hidden = true;
    return;
  }

  let frame = 0;
  let toastTimer = 0;
  let width = window.innerWidth;
  let height = window.innerHeight;
  const pad = 18;
  const size = 44;

  const randomPoint = (): { x: number; y: number } => ({
    x: pad + Math.random() * Math.max(1, width - pad * 2 - size),
    y: pad + Math.random() * Math.max(1, height - pad * 2 - size),
  });

  const measure = (): void => {
    width = window.innerWidth;
    height = window.innerHeight;
  };
  window.addEventListener('resize', measure, { passive: true, signal });

  if (window.sessionStorage.getItem(HUMMINGBIRD_PROMO_FLAG)) applyHummingbirdPromo();

  let x = randomPoint().x;
  let y = randomPoint().y;
  let target = randomPoint();
  let angle = 0;
  let last = performance.now();
  let nextFrame = 0;
  const FRAME_MS = 1000 / 30;
  const motionScale = prefersReducedMotion() ? 0.45 : 1;

  const render = (now: number): void => {
    if (now < nextFrame) {
      frame = window.requestAnimationFrame(render);
      return;
    }
    nextFrame = now + FRAME_MS;
    const delta = Math.min(60, now - last);
    last = now;
    const dx = target.x - x;
    const dy = target.y - y;
    const distance = Math.hypot(dx, dy);

    if (distance < 14) {
      target = randomPoint();
    } else {
      const step = Math.min(distance, 0.075 * motionScale * delta);
      x += (dx / distance) * step;
      y += (dy / distance) * step;
      const desired = (Math.atan2(dy, dx) * 180) / Math.PI;
      const diff = ((desired - angle + 540) % 360) - 180;
      angle += diff * Math.min(1, delta / 260);
    }

    const bob = Math.sin(now / 240) * 2 * motionScale;
    bird.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + bob).toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg)`;
    frame = window.requestAnimationFrame(render);
  };

  frame = window.requestAnimationFrame(render);

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        last = performance.now();
        nextFrame = 0;
        frame = window.requestAnimationFrame(render);
      }
    },
    { signal },
  );

  const showToast = (): void => {
    if (!toast) return;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  };

  if (window.sessionStorage.getItem(HUMMINGBIRD_TOAST_FLAG)) {
    window.sessionStorage.removeItem(HUMMINGBIRD_TOAST_FLAG);
    window.setTimeout(showToast, 350);
  }

  const close = (): void => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (!bird.hidden) bird.focus();
  };

  const open = (): void => {
    try {
      window.localStorage.setItem(HUMMINGBIRD_CAUGHT_FLAG, '1');
    } catch {
    }
    bird.hidden = true;
    window.sessionStorage.setItem(HUMMINGBIRD_PROMO_FLAG, '1');
    applyHummingbirdPromo();
    reachGoal('hummingbird_caught');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector<HTMLButtonElement>('.hummingbird-close')?.focus();
  };

  bird.addEventListener('click', open, { signal });
  modal.querySelectorAll<HTMLElement>('[data-hummingbird-close]').forEach((el) => {
    el.addEventListener('click', close, { signal });
  });
  claim?.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      void copyHummingbirdPromo().then(() => {
        applyHummingbirdPromo();
        window.sessionStorage.setItem(HUMMINGBIRD_TOAST_FLAG, '1');
        showToast();
        reachGoal('promo_copy');
      });
      close();
      const href = claim.getAttribute('href');
      if (href) window.setTimeout(() => window.location.assign(href), 900);
    },
    { signal },
  );
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') close();
    },
    { signal },
  );

  signal.addEventListener(
    'abort',
    () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(toastTimer);
      document.body.style.overflow = '';
    },
    { once: true },
  );
}

// «Печенье с предсказанием»: шарик в шапке открывает модалку с пожеланием.
// После открытия печенья шарик скрывается на 24 часа, затем появляется снова.
const FORTUNE_STORAGE_KEY = 'iva-fortune-2027-hidden-until';
const FORTUNE_HIDE_MS = 24 * 60 * 60 * 1000;

type FortuneAudience = 'business' | 'private';

function readFortuneHiddenUntil(): number {
  try {
    const value = Number(window.localStorage.getItem(FORTUNE_STORAGE_KEY) ?? '0');
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

function writeFortuneHiddenUntil(until: number): void {
  try {
    if (until > 0) window.localStorage.setItem(FORTUNE_STORAGE_KEY, String(until));
    else window.localStorage.removeItem(FORTUNE_STORAGE_KEY);
  } catch {
    // localStorage недоступен — работаем без запоминания
  }
}

function normalizeFortuneHiddenUntil(now: number): number {
  const until = readFortuneHiddenUntil();
  if (until <= now) {
    if (until > 0) writeFortuneHiddenUntil(0);
    return 0;
  }
  // Старые версии могли записать скрытие до конца акции — ограничиваем его сутками.
  const maxUntil = now + FORTUNE_HIDE_MS;
  if (until > maxUntil) {
    writeFortuneHiddenUntil(maxUntil);
    return maxUntil;
  }
  return until;
}

function isFortuneAudience(value: string | undefined): value is FortuneAudience {
  return value === 'business' || value === 'private';
}

function initialFortuneAudience(): FortuneAudience {
  if (/\/private(\/|$)/.test(window.location.pathname)) return 'private';
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('audience') === 'private') return 'private';
    if (window.sessionStorage.getItem(AUDIENCE_STORAGE_KEY) === '1') return 'private';
  } catch {
    // sessionStorage может быть недоступен
  }
  return 'business';
}

function restartClass(element: Element | null, className: string): void {
  if (!element) return;
  element.classList.remove(className);
  if (element instanceof HTMLElement) void element.offsetWidth;
  void element.getBoundingClientRect();
  element.classList.add(className);
}

function popFortuneButton(button: HTMLElement): void {
  if (prefersReducedMotion() || typeof button.animate !== 'function') return;
  button.animate(
    [
      { transform: 'scale(0.94)' },
      { transform: 'scale(1.06)', offset: 0.55 },
      { transform: 'scale(1)' },
    ],
    { duration: 320, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)' },
  );
}

function initFortuneCookie(signal: AbortSignal): void {
  const triggers = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fortune-trigger]'));
  if (triggers.length === 0) return;

  const html = document.documentElement;

  const setTriggersVisible = (visible: boolean): void => {
    html.classList.toggle('fortune-hidden', !visible);
    triggers.forEach((trigger) => {
      trigger.hidden = !visible;
      trigger.closest('.header-cta-wrap')?.classList.toggle('has-fortune', visible);
    });
  };

  const now = Date.now();
  if (now >= FORTUNE_PROMO_ENDS_AT) {
    setTriggersVisible(false);
    return;
  }

  const modal = document.querySelector<HTMLDialogElement>('[data-fortune-modal]');
  if (!modal) return;

  const textEl = modal.querySelector<HTMLElement>('[data-fortune-text]');
  const slip = modal.querySelector<HTMLElement>('[data-fortune-slip]');
  const cta = modal.querySelector<HTMLAnchorElement>('[data-fortune-cta]');
  const moreBtn = modal.querySelector<HTMLButtonElement>('[data-fortune-more]');
  const sparks = modal.querySelector<HTMLElement>('[data-fortune-sparks]');
  const cookieArt = modal.querySelector<SVGElement>('[data-fortune-cookie]');
  const closeBtn = modal.querySelector<HTMLButtonElement>('[data-fortune-close="x"]');
  const audienceBtns = Array.from(
    modal.querySelectorAll<HTMLButtonElement>('[data-fortune-audience]'),
  );
  const base = modal.dataset.fortuneBase ?? '/';

  let hideTimer = 0;

  const clearHideTimer = (): void => {
    if (!hideTimer) return;
    window.clearTimeout(hideTimer);
    hideTimer = 0;
  };

  const showTriggersIfPromoActive = (): void => {
    clearHideTimer();
    if (Date.now() < FORTUNE_PROMO_ENDS_AT) setTriggersVisible(true);
    else setTriggersVisible(false);
  };

  const scheduleReappear = (until: number): void => {
    clearHideTimer();
    const delay = until - Date.now();
    if (delay <= 0) {
      writeFortuneHiddenUntil(0);
      showTriggersIfPromoActive();
      return;
    }
    hideTimer = window.setTimeout(() => {
      hideTimer = 0;
      writeFortuneHiddenUntil(0);
      showTriggersIfPromoActive();
    }, Math.min(delay, 0x7fffffff));
  };

  const pools: Record<FortuneAudience, readonly string[]> = {
    business: FORTUNE_BUSINESS,
    private: FORTUNE_PRIVATE,
  };
  const lastPick: Record<FortuneAudience, number> = { business: -1, private: -1 };
  let audience: FortuneAudience = initialFortuneAudience();

  const pickPrediction = (target: FortuneAudience): string => {
    const pool = pools[target];
    let index = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && index === lastPick[target]) {
      index = (index + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    }
    lastPick[target] = index;
    return pool[index];
  };

  const renderAudience = (next: FortuneAudience, animate: boolean): void => {
    audience = next;
    audienceBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.fortuneAudience === next));
    });
    if (cta) cta.href = `${base}brief/?segment=${next}`;
    if (textEl) {
      textEl.textContent = pickPrediction(next);
      if (animate) restartClass(slip, 'is-new');
    }
  };

  const burst = (): void => {
    restartClass(sparks, 'is-bursting');
    restartClass(cookieArt, 'is-spinning');
  };

  const openModal = (): void => {
    if (modal.open) return;
    renderAudience(audience, false);
    modal.showModal();
    document.documentElement.classList.add('fortune-open');
    burst();
    closeBtn?.focus({ preventScroll: true });
    const hideUntil = Date.now() + FORTUNE_HIDE_MS;
    writeFortuneHiddenUntil(hideUntil);
    scheduleReappear(hideUntil);
    reachGoal('fortune_cookie_open');
  };

  const closeModal = (): void => {
    if (!modal.open) return;
    setTriggersVisible(false);
    modal.close();
  };

  const hiddenUntil = normalizeFortuneHiddenUntil(Date.now());
  if (hiddenUntil > 0) {
    setTriggersVisible(false);
    scheduleReappear(hiddenUntil);
  } else {
    setTriggersVisible(true);
  }

  renderAudience(audience, false);

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openModal(), { signal });
  });

  audienceBtns.forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        const next = btn.dataset.fortuneAudience;
        if (!isFortuneAudience(next) || next === audience) return;
        renderAudience(next, true);
        burst();
        popFortuneButton(btn);
      },
      { signal },
    );
  });

  moreBtn?.addEventListener(
    'click',
    () => {
      if (textEl) textEl.textContent = pickPrediction(audience);
      restartClass(slip, 'is-new');
      burst();
      reachGoal('fortune_cookie_more');
    },
    { signal },
  );

  cta?.addEventListener(
    'click',
    () => {
      reachGoal('fortune_cookie_cta');
      closeModal();
    },
    { signal },
  );

  closeBtn?.addEventListener('click', () => closeModal(), { signal });

  modal.addEventListener(
    'click',
    (event) => {
      if (event.target === modal) closeModal();
    },
    { signal },
  );

  modal.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      closeModal();
    },
    { signal },
  );

  modal.addEventListener(
    'close',
    () => {
      document.documentElement.classList.remove('fortune-open');
      setTriggersVisible(false);
    },
    { signal },
  );

  signal.addEventListener(
    'abort',
    () => {
      clearHideTimer();
      document.documentElement.classList.remove('fortune-open');
      if (modal.open) modal.close();
    },
    { once: true },
  );
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  phase: number;
  phaseSpeed: number;
  alpha: number;
}

function initSnow(signal: AbortSignal): void {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-snow]');
  if (!canvas || prefersReducedMotion()) return;

  const context = canvas.getContext('2d');
  if (!context) return;

  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const spriteContext = sprite.getContext('2d');
  if (!spriteContext) return;
  const gradient = spriteContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  gradient.addColorStop(0.3, 'rgba(214, 227, 247, 0.85)');
  gradient.addColorStop(0.65, 'rgba(128, 153, 194, 0.4)');
  gradient.addColorStop(1, 'rgba(128, 153, 194, 0)');
  spriteContext.fillStyle = gradient;
  spriteContext.fillRect(0, 0, 64, 64);

  const dpr = 1;
  let width = 0;
  let height = 0;
  let flakes: Snowflake[] = [];
  let frame = 0;
  let last = performance.now();
  let nextFrame = 0;
  const FRAME_MS = 1000 / 30;

  const makeFlake = (anywhere: boolean): Snowflake => {
    const depth = Math.random();
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -6 - Math.random() * 24,
      radius: 0.7 + depth * 1.9,
      speed: 12 + depth * 34,
      drift: (Math.random() - 0.5) * 6,
      sway: 7 + Math.random() * 15,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.25 + Math.random() * 0.5,
      alpha: 0.2 + depth * 0.28,
    };
  };

  const build = (): void => {
    const count = Math.round(Math.min(42, Math.max(14, (width * height) / 30000)));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  };

  const resize = (): void => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  };

  const render = (now: number): void => {
    if (now < nextFrame) {
      frame = window.requestAnimationFrame(render);
      return;
    }
    nextFrame = now + FRAME_MS;
    const delta = Math.min(64, now - last) / 1000;
    last = now;
    context.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.phase += flake.phaseSpeed * delta;
      flake.x += (Math.sin(flake.phase) * flake.sway + flake.drift) * delta;

      if (flake.y - flake.radius > height) {
        Object.assign(flake, makeFlake(false));
      }

      if (flake.x < -20) flake.x = width + 12;
      if (flake.x > width + 20) flake.x = -12;

      const size = flake.radius * 4.4;
      context.globalAlpha = flake.alpha;
      context.drawImage(sprite, flake.x - size / 2, flake.y - size / 2, size, size);
    }

    frame = window.requestAnimationFrame(render);
  };

  const start = (): void => {
    if (frame) return;
    last = performance.now();
    nextFrame = 0;
    frame = window.requestAnimationFrame(render);
  };

  const stop = (): void => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  };

  resize();
  window.addEventListener('resize', resize, { passive: true, signal });

  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) stop();
      else start();
    },
    { signal },
  );

  signal.addEventListener('abort', stop, { once: true });
  start();
}

function initHeroPause(signal: AbortSignal): void {
  const art = document.querySelector<HTMLElement>('[data-hero-art]');
  if (!art || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      art.dataset.paused = String(!entry.isIntersecting);
    },
    { threshold: 0 },
  );
  observer.observe(art);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}

function initReveal(): void {
  revealObserver?.disconnect();
  revealObserver = null;

  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (items.length === 0) return;

  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px 80px 0px' },
  );

  items.forEach((item) => revealObserver?.observe(item));
}

function initAccordions(signal: AbortSignal): void {
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const trigger = target.closest<HTMLButtonElement>('[data-accordion-trigger]');
      if (!trigger) return;

      const accordion = trigger.closest('[data-accordion]');
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      if (accordion) {
        accordion.querySelectorAll<HTMLButtonElement>('[data-accordion-trigger]').forEach((other) => {
          if (other === trigger) return;
          other.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(other.getAttribute('aria-controls') ?? '');
          if (otherPanel) otherPanel.dataset.open = 'false';
        });
      }

      trigger.setAttribute('aria-expanded', String(!isOpen));
      const panel = document.getElementById(trigger.getAttribute('aria-controls') ?? '');
      if (panel) panel.dataset.open = String(!isOpen);
    },
    { signal },
  );
}

function isValidContact(value: string): boolean {
  const raw = value.trim();
  if (!raw || raw.length > 120) return false;
  if (/^@[a-zA-Z0-9_]{3,32}$/.test(raw)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw)) return true;

  const digits = raw.replace(/\D/g, '');
  return /^[+]?[\d\s().-]{10,25}$/.test(raw) && digits.length >= 10 && digits.length <= 15;
}

function setFieldError(form: HTMLFormElement, name: string, message: string): void {
  const fields = form.querySelectorAll<HTMLElement>(`[name="${name}"]`);
  const error = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);

  if (message) {
    fields.forEach((field) => field.setAttribute('aria-invalid', 'true'));
    if (error) error.textContent = message;
  } else {
    fields.forEach((field) => field.removeAttribute('aria-invalid'));
    if (error) error.textContent = '';
  }
}

function channelOf(form: HTMLFormElement): string {
  const checked = form.querySelector<HTMLInputElement>('[name="channel"]:checked');
  if (checked) return checked.value;
  const fixed = form.querySelector<HTMLInputElement>('input[type="hidden"][name="channel"]');
  return fixed?.value || 'email';
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidTelegram(value: string): boolean {
  const raw = value.trim();
  return (
    /^@[a-zA-Z0-9_]{3,32}$/.test(raw) ||
    /^(?:https?:\/\/)?(?:www\.)?t\.me\/[a-zA-Z0-9_]{3,32}\/?$/i.test(raw)
  );
}

function isValidPhone(value: string): boolean {
  const raw = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(raw)) return false;
  const digits = raw.replace(/\D/g, '');
  return digits.length === 11 && (digits.startsWith('7') || digits.startsWith('8'));
}

function contactError(channel: string, value: string): string {
  const raw = value.trim();
  if (!raw) return 'Оставьте контакт для ответа';
  if (channel === 'email') {
    return isValidEmail(raw) ? '' : 'Похоже, в email опечатка — проверьте адрес';
  }
  if (channel === 'telegram') {
    return isValidTelegram(raw) ? '' : 'Укажите @ник или ссылку вида t.me/username';
  }
  if (channel === 'phone' || channel === 'whatsapp') {
    return isValidPhone(raw) ? '' : 'Укажите телефон в формате +7 (900) 000-00-00';
  }
  if (!isValidContact(raw)) return 'Укажите телефон, email или @ник в Telegram';
  return '';
}

function applyChannel(form: HTMLFormElement): void {
  const channel = channelOf(form);
  const input = form.querySelector<HTMLInputElement>('[name="contact"]');
  const label = form.querySelector<HTMLElement>('[data-contact-label]');
  const hint = form.querySelector<HTMLElement>('[data-contact-hint]');
  if (!input) return;

  if (channel === 'any') {
    if (label) label.innerHTML = 'Контакт для ответа <span class="req" aria-hidden="true">*</span>';
    input.placeholder = 'Телефон, email или @ник в Telegram';
    input.autocomplete = 'off';
    input.inputMode = 'text';
    if (hint) hint.textContent = 'Напишем туда, где удобнее: в мессенджер, на почту или позвоним.';
    return;
  }

  if (channel === 'email') {
    if (label) label.innerHTML = 'Email для ответа <span class="req" aria-hidden="true">*</span>';
    input.placeholder = 'you@example.ru';
    input.autocomplete = 'email';
    input.inputMode = 'email';
    if (hint) hint.textContent = 'Пришлём смету и уточнения на почту.';
  } else if (channel === 'telegram') {
    if (label) label.innerHTML = 'Telegram <span class="req" aria-hidden="true">*</span>';
    input.placeholder = '@username или https://t.me/username';
    input.autocomplete = 'off';
    input.inputMode = 'text';
    if (hint) hint.textContent = 'Оставьте @ник или ссылку на профиль в Telegram.';
  } else if (channel === 'whatsapp') {
    if (label) label.innerHTML = 'WhatsApp <span class="req" aria-hidden="true">*</span>';
    input.placeholder = '+7 900 000-00-00';
    input.autocomplete = 'tel';
    input.inputMode = 'tel';
    if (hint) hint.textContent = 'Напишем в WhatsApp в рабочее время.';
  } else {
    if (label) label.innerHTML = 'Телефон <span class="req" aria-hidden="true">*</span>';
    input.placeholder = '+7 900 000-00-00';
    input.autocomplete = 'tel';
    input.inputMode = 'tel';
    if (hint) hint.textContent = 'Позвоним или напишем в мессенджер в рабочее время.';
  }

  if ((channel === 'phone' || channel === 'whatsapp') && /^[+\d\s().-]+$/.test(input.value.trim())) {
    applyPhoneMask(input);
  }
}

function applyPhoneMask(input: HTMLInputElement): void {
  const digits = input.value.replace(/\D/g, '');
  if (!digits) {
    input.value = '';
    return;
  }
  let normalized = digits;
  if (normalized.startsWith('8')) normalized = `7${normalized.slice(1)}`;
  if (!normalized.startsWith('7')) normalized = `7${normalized}`;
  normalized = normalized.slice(0, 11);

  const parts = [
    '+7',
    normalized.length > 1 ? ` (${normalized.slice(1, 4)}` : '',
    normalized.length >= 4 ? ')' : '',
    normalized.length > 4 ? ` ${normalized.slice(4, 7)}` : '',
    normalized.length > 7 ? `-${normalized.slice(7, 9)}` : '',
    normalized.length > 9 ? `-${normalized.slice(9, 11)}` : '',
  ];
  input.value = parts.join('');
}

function validateForm(form: HTMLFormElement): boolean {
  const name = form.querySelector<HTMLInputElement>('[name="name"]');
  const contact = form.querySelector<HTMLInputElement>('[name="contact"]');
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  const consent = form.querySelector<HTMLInputElement>('[name="consent"]');
  const link = form.querySelector<HTMLInputElement>('[name="link"]');
  const channel = channelOf(form);

  let valid = true;

  if (link) {
    const linkValue = link.value.trim();
    if (!linkValue) {
      setFieldError(form, 'link', 'Укажите ссылку на сайт или профиль Авито');
      valid = false;
    } else if (linkValue.length > 300) {
      setFieldError(form, 'link', 'Ссылка слишком длинная — до 300 символов');
      valid = false;
    } else if (!/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}(\/\S*)?$/i.test(linkValue)) {
      setFieldError(form, 'link', 'Нужна ссылка вида https://site.ru или site.ru');
      valid = false;
    } else {
      setFieldError(form, 'link', '');
    }
  }

  const nameValue = name?.value.trim() ?? '';
  if (nameValue.length < 2) {
    setFieldError(form, 'name', 'Напишите, как к вам обращаться');
    valid = false;
  } else if (nameValue.length > 80) {
    setFieldError(form, 'name', 'Слишком длинное имя — до 80 символов');
    valid = false;
  } else {
    setFieldError(form, 'name', '');
  }

  const contactMessage = contactError(channel, contact?.value ?? '');
  if (contactMessage) {
    setFieldError(form, 'contact', contactMessage);
    valid = false;
  } else {
    setFieldError(form, 'contact', '');
  }

  if ((message?.value.length ?? 0) > 2000) {
    setFieldError(form, 'message', 'Сообщение длиннее 2000 символов');
    valid = false;
  } else {
    setFieldError(form, 'message', '');
  }

  if (!consent?.checked) {
    setFieldError(form, 'consent', 'Без согласия мы не можем принять заявку');
    valid = false;
  } else {
    setFieldError(form, 'consent', '');
  }

  if (!valid) {
    const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    firstInvalid?.focus({ preventScroll: false });
  }

  return valid;
}

function setFormState(form: HTMLFormElement, state: 'idle' | 'loading' | 'success' | 'error'): void {
  form.dataset.state = state;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit], [data-brief-submit]');
  if (submit) {
    submit.disabled = state === 'loading';
    submit.setAttribute('aria-busy', String(state === 'loading'));
  }
  form
    .querySelectorAll<HTMLButtonElement>('[data-brief-next], [data-brief-back], [data-copy-lead], [data-form-reset], [data-review-reset], [data-review-copy]')
    .forEach((button) => {
      button.disabled = state === 'loading';
    });
  form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea').forEach((field) => {
    if (field.dataset.alwaysEnabled === 'true') return;
    if (field instanceof HTMLInputElement) {
      field.readOnly = state === 'loading';
    }
  });
}

function showFormPanel(
  form: HTMLFormElement,
  panelName: 'success' | 'direct' | 'pending',
  options: { scroll?: boolean } = {},
): void {
  const body = form.querySelector<HTMLElement>('[data-form-body]');
  const success = form.querySelector<HTMLElement>('[data-form-success]');
  const direct = form.querySelector<HTMLElement>('[data-form-direct]');
  const pending = form.querySelector<HTMLElement>('[data-form-pending]');
  const error = form.querySelector<HTMLElement>('[data-form-error]');

  if (body) body.hidden = true;
  if (success) success.hidden = panelName !== 'success';
  if (direct) direct.hidden = panelName !== 'direct';
  if (pending) pending.hidden = panelName !== 'pending';
  if (error) error.hidden = true;

  setFormState(form, panelName === 'success' ? 'success' : 'idle');
  if (panelName === 'success') {
    reachGoal('lead_submit');
    if (form.matches('[data-express-audit]')) reachGoal('express_audit_submit');
  }

  if (options.scroll === false) return;

  const activePanel = panelName === 'success' ? success : panelName === 'direct' ? direct : pending;
  activePanel?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  activePanel?.focus({ preventScroll: true });
}

function syncLeadDistrict(form: HTMLFormElement): void {
  const field = form.querySelector<HTMLElement>('[data-lead-district]');
  const format = form.querySelector<HTMLSelectElement>('[name="format"]');
  const input = form.querySelector<HTMLInputElement>('[name="district"]');
  if (!field || !format || !input) return;

  const needsDistrict = format.value === 'Выезд по Екатеринбургу';
  field.hidden = !needsDistrict;
  input.disabled = !needsDistrict;
  if (!needsDistrict) {
    input.value = '';
    setFieldError(form, 'district', '');
  }
}

function resetForm(form: HTMLFormElement): void {
  const body = form.querySelector<HTMLElement>('[data-form-body]');
  const success = form.querySelector<HTMLElement>('[data-form-success]');
  const direct = form.querySelector<HTMLElement>('[data-form-direct]');
  const pending = form.querySelector<HTMLElement>('[data-form-pending]');
  const error = form.querySelector<HTMLElement>('[data-form-error]');
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  const turnstile = form.querySelector<HTMLInputElement>('[name="turnstileToken"]');

  form.reset();
  if (body) body.hidden = false;
  if (success) success.hidden = true;
  if (direct) direct.hidden = true;
  if (pending) pending.hidden = true;
  if (error) error.hidden = true;
  if (ts) ts.value = String(Date.now());
  if (page) page.value = `${window.location.pathname}${window.location.search}`;
  if (turnstile) turnstile.value = '';
  delete form.dataset.leadId;

  setFormState(form, 'idle');
  applyChannel(form);
  syncLeadDistrict(form);
  form.querySelector<HTMLElement>('[name="name"]')?.focus();

  const widgetId = form.dataset.turnstileWidget;
  if (widgetId && ivaWindow.turnstile) {
    ivaWindow.turnstile.reset(widgetId);
  }
}

function deliveryLabel(delivered: unknown): string {
  const data = delivered as { telegram?: boolean; email?: boolean; actions?: boolean } | null | undefined;
  const channels: string[] = [];
  if (data?.telegram) channels.push('Telegram');
  if (data?.email) channels.push('email');
  if (channels.length > 0) return channels.join(' и ');
  if (data?.actions) return 'сервис доставки';
  return 'сервер';
}

function isQueuedDelivery(delivered: unknown): boolean {
  const data = delivered as { actions?: boolean } | null | undefined;
  return data?.actions === true;
}

function channelLabel(value: unknown): string {
  if (value === 'telegram') return 'Telegram';
  if (value === 'phone') return 'телефон';
  if (value === 'whatsapp') return 'WhatsApp';
  if (value === 'email') return 'Email';
  if (value === 'any') return 'любой канал';
  return String(value ?? '');
}

function segmentLabel(value: unknown): string {
  if (value === 'private') return 'Частным клиентам';
  if (value === 'business') return 'Бизнесу';
  return String(value ?? '');
}

function showLeadSuccess(
  form: HTMLFormElement,
  payload: Record<string, unknown>,
  delivered: unknown,
): void {
  const composition = form.querySelector<HTMLElement>('[data-success-composition]');
  if (composition) {
    const parts = [payload.name, payload.service || 'услуга не выбрана'];
    if (payload.channel && payload.channel !== 'any') parts.push(channelLabel(payload.channel));
    composition.textContent = parts.filter(Boolean).join(' · ');
  }
  const delivery = form.querySelector<HTMLElement>('[data-success-delivery]');
  if (delivery) delivery.textContent = deliveryLabel(delivered);
  const sla = form.querySelector<HTMLElement>('[data-success-sla]');
  if (sla) sla.hidden = !form.querySelector('[data-private-fields]');
  const successText = form.querySelector<HTMLElement>('[data-form-success-text]');
  if (successText && isQueuedDelivery(delivered)) {
    successText.textContent =
      'Заявка принята и передана в сервис доставки. Ответим в течение 15 минут в рабочее время. Если ответа нет, продублируйте её в Telegram — текст уже готов.';
  }

  showFormPanel(form, 'success');
}

function showFormError(form: HTMLFormElement, text: string): void {
  const error = form.querySelector<HTMLElement>('[data-form-error]');
  const errorText = form.querySelector<HTMLElement>('[data-form-error-text]');
  if (errorText) errorText.textContent = text;
  if (error) error.hidden = false;
  setFormState(form, 'error');
  error?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
}

function loadTurnstile(): Promise<void> {
  if (ivaWindow.turnstile) return Promise.resolve();
  if (ivaWindow.__ivaTurnstilePromise) return ivaWindow.__ivaTurnstilePromise;

  ivaWindow.__ivaTurnstilePromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Turnstile failed to load'));
    document.head.appendChild(script);
  });

  return ivaWindow.__ivaTurnstilePromise;
}

function initTurnstile(form: HTMLFormElement): void {
  const sitekey = form.dataset.turnstileSitekey?.trim();
  if (!sitekey) return;

  const container = form.querySelector<HTMLElement>('[data-turnstile]');
  const token = form.querySelector<HTMLInputElement>('[name="turnstileToken"]');
  if (!container || !token) return;

  container.hidden = false;

  loadTurnstile()
    .then(() => {
      if (!ivaWindow.turnstile || container.dataset.rendered === 'true') return;
      const widgetId = ivaWindow.turnstile.render(container, {
        sitekey,
        theme: 'light',
        callback: (value: string) => {
          token.value = value;
        },
        'expired-callback': () => {
          token.value = '';
        },
        'error-callback': () => {
          token.value = '';
        },
      });
      container.dataset.rendered = 'true';
      form.dataset.turnstileWidget = widgetId;
    })
    .catch(() => {
      container.hidden = true;
      delete form.dataset.turnstileSitekey;
    });
}

function syncServiceValue(form: HTMLFormElement, value: string): void {
  const hidden = form.querySelector<HTMLInputElement>('[data-service-value]');
  if (hidden) hidden.value = value;
  const native = form.querySelector<HTMLSelectElement>('[data-service-native]');
  if (native && native.value !== value) native.value = value;
}

function initServiceSelect(form: HTMLFormElement, signal: AbortSignal): void {
  const native = form.querySelector<HTMLSelectElement>('[data-service-native]');
  if (!native) return;

  const sync = (): void => {
    syncServiceValue(form, native.value);
    setFieldError(form, 'service', '');
  };

  native.addEventListener('change', sync, { signal });
  sync();
}

function applyRequestedService(form: HTMLFormElement, requested: string | null): void {
  if (!requested) return;
  const hidden = form.querySelector<HTMLInputElement>('[data-service-value]');
  if (!hidden) return;
  const native = form.querySelector<HTMLSelectElement>('[data-service-native]');
  const option = Array.from(native?.options ?? []).find((item) => item.value === requested);
  if (option) {
    syncServiceValue(form, requested);
  }
}

function initCatalogSwitch(signal: AbortSignal): void {
  const root = document.querySelector<HTMLElement>('[data-catalog-switch]');
  if (!root) return;
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-catalog-target]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-catalog-panel]'));

  const activate = (target: string): void => {
    buttons.forEach((button) => {
      const active = button.dataset.catalogTarget === target;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.catalogPanel !== target;
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => activate(button.dataset.catalogTarget ?? 'business'), { signal });
  });
}

function initForms(signal: AbortSignal): void {
  const requested = new URLSearchParams(window.location.search).get('service');

  document.querySelectorAll<HTMLFormElement>('[data-lead-form]').forEach((form) => {
    const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
    const page = form.querySelector<HTMLInputElement>('[name="page"]');
    if (ts) ts.value = String(Date.now());
    if (page) page.value = `${window.location.pathname}${window.location.search}`;

    initServiceSelect(form, signal);
    applyRequestedService(form, requested);
    applyChannel(form);
    syncLeadDistrict(form);

    if (!form.dataset.endpoint?.trim() && !form.dataset.endpointFallback?.trim()) {
      showFormPanel(form, 'direct', { scroll: false });
      return;
    }

    initTurnstile(form);
  });

  document.querySelectorAll<HTMLFormElement>('[data-brief-form]').forEach((form) => {
    initBriefForm(form, signal);
  });

  document.querySelectorAll<HTMLFormElement>('[data-review-form]').forEach((form) => {
    initReviewForm(form, signal);
  });

  initCatalogSwitch(signal);

  document.addEventListener(
    'submit',
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.matches('[data-lead-form]')) {
        event.preventDefault();
        void submitForm(form);
      } else if (form.matches('[data-brief-form]')) {
        event.preventDefault();
        void submitBrief(form);
      } else if (form.matches('[data-review-form]')) {
        event.preventDefault();
        void submitReview(form);
      }
    },
    { signal, capture: true },
  );

  document.addEventListener(
    'change',
    (event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLSelectElement)) return;
      const form = field.closest<HTMLFormElement>('[data-lead-form], [data-brief-form], [data-review-form]');
      if (!form) return;
      if (field.name === 'rating') {
        setFieldError(form, 'rating', '');
        return;
      }
      if (field.name === 'format') {
        syncLeadDistrict(form);
        setFieldError(form, 'format', '');
        return;
      }
      if (field.name !== 'channel') return;
      applyChannel(form);
      setFieldError(form, 'channel', '');
    },
    { signal },
  );

  document.addEventListener(
    'focusout',
    (event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLTextAreaElement)) return;
      const form = field.closest<HTMLFormElement>('[data-lead-form], [data-brief-form], [data-review-form]');
      if (!form) return;

      if (field.name === 'name') {
        const value = field.value.trim();
        setFieldError(form, 'name', value.length > 0 && value.length < 2 ? 'Напишите имя целиком' : '');
      }

      if (field.name === 'contact' && field.value.trim().length > 0) {
        if (form.matches('[data-review-form]')) {
          setFieldError(
            form,
            'contact',
            isValidContact(field.value) ? '' : 'Укажите телефон, email или @ник — или оставьте поле пустым',
          );
        } else {
          setFieldError(form, 'contact', contactError(channelOf(form), field.value));
        }
      }
    },
    { signal },
  );

  document.addEventListener(
    'input',
    (event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLTextAreaElement)) return;
      const form = field.closest<HTMLFormElement>('[data-lead-form], [data-brief-form], [data-review-form]');
      if (!form) return;

      const contactChannel = channelOf(form);
      if (
        field.name === 'contact' &&
        (contactChannel === 'phone' || contactChannel === 'whatsapp') &&
        field instanceof HTMLInputElement &&
        form.matches('[data-lead-form], [data-brief-form]')
      ) {
        applyPhoneMask(field);
      }

      if (field.getAttribute('aria-invalid') === 'true') {
        setFieldError(form, field.name, '');
      }

      if (field.name === 'consent') {
        setFieldError(form, 'consent', '');
      }
    },
    { signal },
  );

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const reset = target.closest<HTMLButtonElement>('[data-form-reset]');
      if (reset) {
        const form = reset.closest<HTMLFormElement>('[data-lead-form]');
        if (form) resetForm(form);
        return;
      }

      const reviewReset = target.closest<HTMLButtonElement>('[data-review-reset]');
      if (reviewReset) {
        const form = reviewReset.closest<HTMLFormElement>('[data-review-form]');
        if (form) resetReviewForm(form);
        return;
      }

      const reviewCopy = target.closest<HTMLButtonElement>('[data-review-copy]');
      if (reviewCopy) {
        const form = reviewCopy.closest<HTMLFormElement>('[data-review-form]');
        const text = form?.dataset.pendingReview ?? '';
        if (!text) return;
        void copyText(text).then((ok) => {
          if (!ok) return;
          const original = reviewCopy.innerHTML;
          reviewCopy.innerHTML = 'Скопировано';
          window.setTimeout(() => {
            reviewCopy.innerHTML = original;
          }, 2000);
        });
        return;
      }

      const copy = target.closest<HTMLButtonElement>('[data-copy-lead]');
      if (copy) {
        const form = copy.closest<HTMLFormElement>('[data-lead-form], [data-brief-form]');
        const text = form?.dataset.pendingLead ?? '';
        if (!text) return;
        void copyText(text).then((ok) => {
          if (!ok) return;
          const original = copy.innerHTML;
          copy.innerHTML = 'Скопировано';
          window.setTimeout(() => {
            copy.innerHTML = original;
          }, 2000);
        });
      }
    },
    { signal },
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      helper.remove();
      return true;
    } catch {
      return false;
    }
  }
}

const GITHUB_DISPATCH_URL =
  'https://api.github.com/repos/nazadnem-cyber/iva/actions/workflows/lead-to-telegram.yml/dispatches';
const GITHUB_TOKEN = import.meta.env.PUBLIC_GITHUB_TOKEN ?? '';

function buildLeadText(payload: Record<string, unknown>): string {
  const details: string[] = [];
  if (payload.segment === 'private') details.push('Сегмент: частным клиентам');
  else if (payload.segment === 'business') details.push('Сегмент: бизнесу');
  if (payload.site) details.push(`Сайт: ${String(payload.site)}`);
  if (payload.scale) details.push(`Масштаб: ${String(payload.scale)}`);
  if (payload.budget) details.push(`Бюджет: ${String(payload.budget)}`);
  if (payload.deadline) details.push(`Желаемые сроки: ${String(payload.deadline)}`);
  if (payload.hasBrand) details.push(`Логотип/фирстиль: ${String(payload.hasBrand)}`);
  if (payload.references) details.push(`Референсы: ${String(payload.references)}`);
  if (payload.socialLinks) details.push(`Соцсети и кабинеты: ${String(payload.socialLinks)}`);
  if (payload.format) details.push(`Формат: ${String(payload.format)}`);
  if (payload.district) details.push(`Район: ${String(payload.district)}`);
  if (payload.urgency) details.push(`Срочность: ${String(payload.urgency)}`);
  if (payload.channel) details.push(`Канал: ${String(payload.channel)}`);

  return [
    payload.kind === 'brief' ? 'Новая заявка с брифа IVA' : 'Новая заявка с сайта IVA',
    '',
    `Имя: ${String(payload.name ?? '')}`,
    `Контакт: ${String(payload.contact ?? '')}`,
    `Услуга: ${String(payload.service || 'не выбрана')}`,
    ...details,
    `Сообщение: ${String(payload.message || '—')}`,
    `Страница: ${String(payload.page || '—')}`,
  ]
    .join('\n')
    .slice(0, 1500);
}

function applyLeadText(form: HTMLFormElement, text: string): void {
  form.dataset.pendingLead = text;
  const telegramUrl = form.dataset.telegramUrl?.trim() || 'https://t.me/bodromore';
  form.querySelectorAll<HTMLAnchorElement>('[data-telegram-fallback]').forEach((link) => {
    link.href = `${telegramUrl}?text=${encodeURIComponent(text)}`;
  });
  const email = form.dataset.email?.trim() || 'hello@ivaviva.ru';
  form.querySelectorAll<HTMLAnchorElement>('[data-mailto-lead]').forEach((link) => {
    link.href = `mailto:${email}?subject=${encodeURIComponent('Заявка с сайта IVA')}&body=${encodeURIComponent(text)}`;
  });
}

function restoreLeadText(form: HTMLFormElement): void {
  let text = '';
  try {
    text = window.sessionStorage.getItem('iva-lead-text') ?? '';
  } catch {
    text = '';
  }
  if (text) applyLeadText(form, text);
}

function handleLeadRedirect(): void {
  const params = new URLSearchParams(window.location.search);
  const result = params.get('lead');
  if (result !== 'ok' && result !== 'fail') return;

  params.delete('lead');
  const query = params.toString();
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
  );

  // На страницах со статьями перед основной формой может стоять форма экспресс-аудита —
  // результат возврата относим к основной заявке, а не к ней.
  const form =
    document.querySelector<HTMLFormElement>('[data-lead-form]:not([data-express-audit])') ??
    document.querySelector<HTMLFormElement>('[data-lead-form]');
  if (!form) return;
  restoreLeadText(form);
  if (result === 'ok') {
    showFormPanel(form, 'success');
  } else {
    showFormError(form, 'Не удалось отправить заявку. Нажмите «Telegram» в панели ниже — текст заявки уже готов.');
  }
}

function layoutTop(element: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

function scrollToHash(signal: AbortSignal): void {
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return;

  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
  }

  const target = document.getElementById(id);
  if (!target) return;

  let cancelled = false;
  const cancel = (): void => {
    cancelled = true;
  };

  const interrupts: Array<[keyof WindowEventMap, AddEventListenerOptions]> = [
    ['wheel', { passive: true, once: true }],
    ['touchstart', { passive: true, once: true }],
    ['keydown', { once: true }],
  ];
  interrupts.forEach(([type, options]) => window.addEventListener(type, cancel, options));
  signal.addEventListener(
    'abort',
    () => interrupts.forEach(([type]) => window.removeEventListener(type, cancel)),
    { once: true },
  );

  const align = (): void => {
    if (cancelled || !target.isConnected) return;

    const offset = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const top = Math.min(Math.max(layoutTop(target) - offset, 0), max);

    window.scrollTo({ top, behavior: 'instant' });
  };

  const alignSoon = (): void => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(align));
  };

  alignSoon();

  if (document.fonts?.ready) {
    void document.fonts.ready.then(alignSoon);
  }

  const reveal = target.closest<HTMLElement>('[data-reveal]');
  if (reveal) {
    reveal.addEventListener(
      'transitionend',
      (event) => {
        if (event.target === reveal && event.propertyName === 'transform') align();
      },
      { signal },
    );
  }

  const settleTimers = [600, 1200].map((delay) => window.setTimeout(align, delay));
  const restoreSmooth = window.setTimeout(() => {
    document.documentElement.style.removeProperty('scroll-behavior');
  }, 1400);
  signal.addEventListener(
    'abort',
    () => {
      settleTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(restoreSmooth);
    },
    { once: true },
  );

  window.addEventListener('load', align, { once: true, signal });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(align);
    observer.observe(document.body);
    const stopObserver = window.setTimeout(() => observer.disconnect(), 2500);
    signal.addEventListener(
      'abort',
      () => {
        observer.disconnect();
        window.clearTimeout(stopObserver);
      },
      { once: true },
    );
  }
}

function leadEndpoints(form: HTMLFormElement): string[] {
  const raw = [form.dataset.endpointFallback, form.dataset.endpoint];
  const list = raw
    .map((value) => (value ?? '').trim())
    .filter(Boolean)
    .map((value) => {
      try {
        return new URL(value, window.location.origin).href;
      } catch {
        return '';
      }
    })
    .filter(Boolean);
  return Array.from(new Set(list));
}

interface DeliveryResult {
  ok: boolean;
  delivered?: unknown;
}

async function postLeadJson(
  url: string,
  payload: Record<string, unknown>,
  timeoutMs = 12_000,
): Promise<DeliveryResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    // text/plain — простой CORS-запрос без preflight: не зависит от OPTIONS и работает
    // в сетях, где режутся лишние запросы к Cloudflare. Воркер и Pages Function
    // одинаково принимают JSON и в text/plain.
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; delivered?: unknown }
      | null;
    if (response.ok && data?.ok === true) {
      return { ok: true, delivered: data.delivered };
    }
    return { ok: false };
  } catch {
    return { ok: false };
  } finally {
    window.clearTimeout(timer);
  }
}

async function dispatchToGithub(payload: Record<string, unknown>, timeoutMs = 9_000): Promise<boolean> {
  if (!GITHUB_TOKEN) return false;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(GITHUB_DISPATCH_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ref: 'main', inputs: { payload: JSON.stringify(payload) } }),
      signal: controller.signal,
    });
    await response.text().catch(() => '');
    return response.ok || response.status === 204;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

async function deliverLead(
  form: HTMLFormElement,
  payload: Record<string, unknown>,
): Promise<DeliveryResult> {
  // 1. Свой /api/lead, если сайт развёрнут там, где есть Function (Cloudflare Pages).
  //    На GitHub Pages его нет, поэтому в CI-сборке fallback отключён и лишнего 405 нет.
  const sameOrigin = (form.dataset.endpointFallback ?? '').trim();
  if (sameOrigin) {
    const result = await postLeadJson(new URL(sameOrigin, window.location.origin).href, payload, 4_000);
    if (result.ok) return result;
  }

  // 2. Основной путь для браузера: GitHub Actions доставляет заявку в Telegram, почту и KV.
  //    api.github.com доступен там, где workers.dev и кастомный домен Cloudflare режутся.
  if (await dispatchToGithub(payload)) {
    return { ok: true, delivered: { actions: true } };
  }

  // 3. Прямой запрос к воркеру — если dispatch недоступен.
  const worker = (form.dataset.endpoint ?? '').trim();
  if (worker) {
    const result = await postLeadJson(worker, payload, 6_000);
    if (result.ok) return result;
  }

  return { ok: false };
}

function newLeadId(prefix: string): string {
  try {
    return `${prefix}-${crypto.randomUUID()}`;
  } catch {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function leadIdFor(form: HTMLFormElement, kind: string): string {
  if (!form.dataset.leadId) form.dataset.leadId = newLeadId(kind);
  return form.dataset.leadId;
}

function refreshFillStart(form: HTMLFormElement): void {
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  if (!ts) return;
  const started = Number(ts.value);
  const elapsed = Date.now() - started;
  if (!Number.isFinite(started) || started <= 0 || elapsed > 90 * 60 * 1000 || elapsed < 0) {
    ts.value = String(Date.now());
  }
}

async function submitForm(form: HTMLFormElement): Promise<void> {
  if (form.dataset.state === 'loading') return;

  if (leadEndpoints(form).length === 0 && !GITHUB_TOKEN) {
    showFormPanel(form, 'direct');
    return;
  }

  const honeypot = form.querySelector<HTMLInputElement>('[name="company"]');
  if (honeypot) honeypot.value = '';
  if (!validateForm(form)) return;

  const name = form.querySelector<HTMLInputElement>('[name="name"]');
  const contact = form.querySelector<HTMLInputElement>('[name="contact"]');
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  const token = form.querySelector<HTMLInputElement>('[name="turnstileToken"]');
  const native = form.querySelector<HTMLSelectElement>('[data-service-native]');
  const hiddenService = form.querySelector<HTMLInputElement>('[data-service-value]');

  refreshFillStart(form);
  if (page) page.value = `${window.location.pathname}${window.location.search}`;

  if (form.dataset.turnstileSitekey && token && !token.value) {
    showFormError(form, 'Подтвердите, что вы не робот, и попробуйте снова.');
    return;
  }

  const link = form.querySelector<HTMLInputElement>('[name="link"]');
  const linkValue = link?.value.trim() ?? '';
  const serviceValue = hiddenService?.value ?? '';
  const serviceOverride = form.querySelector<HTMLInputElement>('input[type="hidden"][name="serviceLabel"]')?.value.trim() ?? '';
  const serviceSlugValue =
    serviceValue.trim() ||
    form.querySelector<HTMLInputElement>('input[type="hidden"][name="serviceSlug"]')?.value.trim() ||
    '';
  const serviceLabel =
    serviceOverride || (serviceValue ? native?.selectedOptions[0]?.textContent?.trim() ?? '' : '');
  const rawChannel = channelOf(form);
  const channelValue = rawChannel === 'any' ? '' : rawChannel;
  const messageValue = message?.value.trim() ?? '';
  const fullMessage = linkValue
    ? `Ссылка: ${linkValue}${messageValue ? `\n${messageValue}` : ''}`
    : messageValue;
  const explicitSegment = form.querySelector<HTMLInputElement>('input[type="hidden"][name="segment"]')?.value.trim() ?? '';

  const payload: Record<string, unknown> = {
    id: leadIdFor(form, 'lead'),
    kind: 'lead',
    name: name?.value.trim() ?? '',
    contact: contact?.value.trim() ?? '',
    channel: channelValue,
    service: serviceLabel,
    serviceSlug: serviceSlugValue,
    message: fullMessage,
    consent: true,
    company: '',
    ts: Number(ts?.value ?? 0),
    page: page?.value ?? window.location.pathname,
    turnstileToken: token?.value ?? '',
  };

  if (explicitSegment === 'business' || explicitSegment === 'private') {
    payload.segment = explicitSegment;
  }
  if (linkValue) payload.site = linkValue;

  const format = form.querySelector<HTMLSelectElement>('[name="format"]');
  const district = form.querySelector<HTMLInputElement>('[name="district"]');
  const urgency = form.querySelector<HTMLSelectElement>('[name="urgency"]');
  const formatValue = format?.value ?? '';
  if (formatValue) payload.format = formatValue;
  if (formatValue === 'Выезд по Екатеринбургу' && district?.value.trim()) {
    payload.district = district.value.trim();
  }
  if (urgency?.value) payload.urgency = urgency.value;

  const leadText = buildLeadText(payload);
  applyLeadText(form, leadText);
  try {
    window.sessionStorage.setItem('iva-lead-text', leadText);
  } catch {
  }

  setFormState(form, 'loading');
  const result = await deliverLead(form, payload);

  if (result.ok) {
    showLeadSuccess(form, payload, result.delivered);
    return;
  }

  showFormError(
    form,
    'Сервер не подтвердил доставку. Ниже — готовый текст заявки: скопируйте его или отправьте в Telegram либо письмом.',
  );
}

function reviewRating(form: HTMLFormElement): number {
  const checked = form.querySelector<HTMLInputElement>('[name="rating"]:checked');
  const value = checked ? Number(checked.value) : 0;
  return Number.isInteger(value) && value >= 1 && value <= 5 ? value : 0;
}

function reviewStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

function validateReview(form: HTMLFormElement): boolean {
  const name = form.querySelector<HTMLInputElement>('[name="name"]');
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  const contact = form.querySelector<HTMLInputElement>('[name="contact"]');
  const consent = form.querySelector<HTMLInputElement>('[name="consent"]');
  const rating = reviewRating(form);

  let valid = true;

  const nameValue = name?.value.trim() ?? '';
  if (nameValue.length < 2) {
    setFieldError(form, 'name', 'Напишите, как вас представить');
    valid = false;
  } else if (nameValue.length > 80) {
    setFieldError(form, 'name', 'Слишком длинное имя — до 80 символов');
    valid = false;
  } else {
    setFieldError(form, 'name', '');
  }

  if (!rating) {
    setFieldError(form, 'rating', 'Поставьте оценку от 1 до 5');
    valid = false;
  } else {
    setFieldError(form, 'rating', '');
  }

  const messageValue = message?.value.trim() ?? '';
  if (messageValue.length < 20) {
    setFieldError(form, 'message', 'Расскажите чуть подробнее — минимум 20 символов');
    valid = false;
  } else if (messageValue.length > 1500) {
    setFieldError(form, 'message', 'Отзыв длиннее 1500 символов — сократите, пожалуйста');
    valid = false;
  } else {
    setFieldError(form, 'message', '');
  }

  const contactValue = contact?.value.trim() ?? '';
  if (contactValue && !isValidContact(contactValue)) {
    setFieldError(form, 'contact', 'Укажите телефон, email или @ник — или оставьте поле пустым');
    valid = false;
  } else {
    setFieldError(form, 'contact', '');
  }

  if (!consent?.checked) {
    setFieldError(form, 'consent', 'Без согласия мы не можем опубликовать отзыв');
    valid = false;
  } else {
    setFieldError(form, 'consent', '');
  }

  if (!valid) {
    const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    firstInvalid?.focus({ preventScroll: false });
  }

  return valid;
}

function buildReviewText(payload: Record<string, unknown>): string {
  const lines = [
    'Новый отзыв',
    '',
    `Имя: ${String(payload.name ?? '')}`,
    `Оценка: ${reviewStars(Number(payload.rating ?? 0))} (${String(payload.rating ?? 0)}/5)`,
    `Отзыв: ${String(payload.message ?? '')}`,
  ];
  if (payload.contact) lines.push(`Контакт: ${String(payload.contact)}`);
  lines.push(`Страница: ${String(payload.page || '—')}`);
  return lines.join('\n').slice(0, 1600);
}

function applyReviewFallback(form: HTMLFormElement, text: string): void {
  form.dataset.pendingReview = text;
  const telegramUrl = form.dataset.telegramUrl?.trim() || 'https://t.me/bodromore';
  form.querySelectorAll<HTMLAnchorElement>('[data-review-telegram]').forEach((link) => {
    link.href = `${telegramUrl}?text=${encodeURIComponent(text)}`;
  });
  const email = form.dataset.email?.trim() || 'hello@ivaviva.ru';
  form.querySelectorAll<HTMLAnchorElement>('[data-review-mailto]').forEach((link) => {
    link.href = `mailto:${email}?subject=${encodeURIComponent('Отзыв с сайта IVA')}&body=${encodeURIComponent(text)}`;
  });
}

function updateReviewCounter(form: HTMLFormElement): void {
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  const counter = form.querySelector<HTMLElement>('[data-review-counter]');
  if (!message || !counter) return;
  counter.textContent = `${message.value.length} / 1500`;
}

function showReviewSuccess(form: HTMLFormElement): void {
  const body = form.querySelector<HTMLElement>('[data-review-body]');
  const success = form.querySelector<HTMLElement>('[data-review-success]');
  const error = form.querySelector<HTMLElement>('[data-review-error]');
  if (body) body.hidden = true;
  if (error) error.hidden = true;
  if (success) success.hidden = false;

  setFormState(form, 'success');
  reachGoal('review_submit');
  success?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  success?.focus({ preventScroll: true });
}

function showReviewError(form: HTMLFormElement, text: string): void {
  const error = form.querySelector<HTMLElement>('[data-review-error]');
  const errorText = form.querySelector<HTMLElement>('[data-review-error-text]');
  if (errorText) errorText.textContent = text;
  if (error) error.hidden = false;
  setFormState(form, 'error');
  error?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  error?.focus({ preventScroll: true });
}

function resetReviewForm(form: HTMLFormElement): void {
  const body = form.querySelector<HTMLElement>('[data-review-body]');
  const success = form.querySelector<HTMLElement>('[data-review-success]');
  const error = form.querySelector<HTMLElement>('[data-review-error]');
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  const turnstile = form.querySelector<HTMLInputElement>('[name="turnstileToken"]');

  form.reset();
  if (body) body.hidden = false;
  if (success) success.hidden = true;
  if (error) error.hidden = true;
  if (ts) ts.value = String(Date.now());
  if (page) page.value = `${window.location.pathname}${window.location.search}`;
  if (turnstile) turnstile.value = '';
  delete form.dataset.leadId;
  delete form.dataset.pendingReview;

  form.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((field) => field.removeAttribute('aria-invalid'));
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((field) => {
    field.textContent = '';
  });
  updateReviewCounter(form);
  setFormState(form, 'idle');
  form.querySelector<HTMLElement>('[name="name"]')?.focus();

  const widgetId = form.dataset.turnstileWidget;
  if (widgetId && ivaWindow.turnstile) {
    ivaWindow.turnstile.reset(widgetId);
  }
}

async function submitReview(form: HTMLFormElement): Promise<void> {
  if (form.dataset.state === 'loading') return;

  if (leadEndpoints(form).length === 0 && !GITHUB_TOKEN) {
    showReviewError(form, 'Отправка временно недоступна. Напишите отзыв в Telegram — мы добавим его вручную.');
    return;
  }

  const honeypot = form.querySelector<HTMLInputElement>('[name="company"]');
  if (honeypot) honeypot.value = '';
  if (!validateReview(form)) return;

  const name = form.querySelector<HTMLInputElement>('[name="name"]');
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  const contact = form.querySelector<HTMLInputElement>('[name="contact"]');
  const consent = form.querySelector<HTMLInputElement>('[name="consent"]');
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  const token = form.querySelector<HTMLInputElement>('[name="turnstileToken"]');

  refreshFillStart(form);
  if (page) page.value = `${window.location.pathname}${window.location.search}`;

  if (form.dataset.turnstileSitekey && token && !token.value) {
    showReviewError(form, 'Подтвердите, что вы не робот, и попробуйте снова.');
    return;
  }

  const payload: Record<string, unknown> = {
    id: leadIdFor(form, 'review'),
    kind: 'review',
    name: name?.value.trim() ?? '',
    contact: contact?.value.trim() ?? '',
    channel: 'site',
    rating: reviewRating(form),
    message: message?.value.trim() ?? '',
    consent: Boolean(consent?.checked),
    company: '',
    ts: Number(ts?.value ?? 0),
    page: page?.value ?? window.location.pathname,
    turnstileToken: token?.value ?? '',
  };

  const fallbackText = buildReviewText(payload);
  applyReviewFallback(form, fallbackText);

  setFormState(form, 'loading');
  const result = await deliverLead(form, payload);

  if (result.ok) {
    showReviewSuccess(form);
    return;
  }

  showReviewError(
    form,
    'Сервер не подтвердил отправку. Текст отзыва сохранён: скопируйте его или отправьте в Telegram либо письмом — вводить заново не нужно.',
  );
}

function initReviewForm(form: HTMLFormElement, signal: AbortSignal): void {
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  if (ts) ts.value = String(Date.now());
  if (page) page.value = `${window.location.pathname}${window.location.search}`;

  updateReviewCounter(form);
  form.querySelector<HTMLTextAreaElement>('[name="message"]')?.addEventListener(
    'input',
    () => updateReviewCounter(form),
    { signal },
  );

  initTurnstile(form);
}

const BRIEF_STORAGE_KEY = 'iva-brief-draft';
const BRIEF_STEP_TITLES = ['Задача', 'Вводные', 'Контакты'];

function briefSegment(form: HTMLFormElement): 'business' | 'private' {
  const checked = form.querySelector<HTMLInputElement>('[name="segment"]:checked');
  return checked?.value === 'private' ? 'private' : 'business';
}

function briefStep(form: HTMLFormElement): number {
  const value = Number(form.dataset.step ?? '1');
  return value >= 1 && value <= 3 ? value : 1;
}

function syncBriefDistrict(form: HTMLFormElement): void {
  const format = form.querySelector<HTMLSelectElement>('[name="format"]');
  const input = form.querySelector<HTMLInputElement>('[name="district"]');
  const field = form.querySelector<HTMLElement>('[data-brief-district]');
  const needsDistrict = format?.value === 'Выезд по Екатеринбургу';

  if (field) field.hidden = !needsDistrict;
  if (!input) return;

  input.disabled = !needsDistrict;
  if (needsDistrict) {
    input.required = true;
  } else {
    input.required = false;
    input.value = '';
    setFieldError(form, 'district', '');
  }
}

interface BriefServiceTemplates {
  placeholder: HTMLOptionElement | null;
  groups: Array<{ label: string; options: HTMLOptionElement[] }>;
  other: HTMLOptionElement | null;
}

const briefServiceTemplates = new WeakMap<HTMLSelectElement, BriefServiceTemplates>();

function getBriefServiceTemplates(service: HTMLSelectElement): BriefServiceTemplates {
  const cached = briefServiceTemplates.get(service);
  if (cached) return cached;

  const placeholder = service.querySelector<HTMLOptionElement>('option[value=""]');
  const groups = Array.from(service.querySelectorAll('optgroup')).map((group) => ({
    label: group.label,
    options: Array.from(group.querySelectorAll('option')).map(
      (option) => option.cloneNode(true) as HTMLOptionElement,
    ),
  }));
  const other = service.querySelector<HTMLOptionElement>('option[value="other"]');
  const templates: BriefServiceTemplates = {
    placeholder: placeholder ? (placeholder.cloneNode(true) as HTMLOptionElement) : null,
    groups,
    other: other ? (other.cloneNode(true) as HTMLOptionElement) : null,
  };
  briefServiceTemplates.set(service, templates);
  return templates;
}

function renderBriefServices(
  form: HTMLFormElement,
  segment: 'business' | 'private',
  service: HTMLSelectElement,
): void {
  if (service.dataset.segmentMode === segment) return;

  const templates = getBriefServiceTemplates(service);
  const previous = service.value;
  service.replaceChildren();
  if (templates.placeholder) service.append(templates.placeholder.cloneNode(true));

  for (const group of templates.groups) {
    const items = group.options.filter((option) =>
      (option.dataset.segment ?? 'business private').split(' ').includes(segment),
    );
    if (items.length === 0) continue;
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.label;
    items.forEach((option) => {
      const clone = option.cloneNode(true) as HTMLOptionElement;
      const segmentTitle =
        segment === 'private' ? clone.dataset.titlePrivate : clone.dataset.titleBusiness;
      if (segmentTitle) {
        clone.textContent = segmentTitle;
        clone.dataset.label = segmentTitle;
      }
      optgroup.append(clone);
    });
    service.append(optgroup);
  }

  if (templates.other) service.append(templates.other.cloneNode(true));

  const allowed = previous !== '' && Array.from(service.options).some((option) => option.value === previous);
  service.value = allowed ? previous : '';
  service.dataset.segmentMode = segment;
  if (previous !== '' && !allowed) setFieldError(form, 'service', '');
}

function briefServiceDirection(form: HTMLFormElement): 'it' | 'marketing' | 'design' {
  const service = form.querySelector<HTMLSelectElement>('[data-brief-service]');
  const direction = service?.selectedOptions[0]?.dataset.direction;
  return direction === 'design' || direction === 'marketing' ? direction : 'it';
}

function refreshBriefDirection(form: HTMLFormElement): void {
  const direction = briefServiceDirection(form);
  form.querySelectorAll<HTMLElement>('[data-brief-direction-field]').forEach((field) => {
    const active = field.dataset.briefDirectionField === direction;
    field.hidden = !active;
    field
      .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')
      .forEach((control) => {
        control.disabled = !active;
        if (!active) control.value = '';
      });
    if (!active) {
      const fieldName = field.querySelector<HTMLElement>('[name]')?.getAttribute('name');
      if (fieldName) setFieldError(form, fieldName, '');
    }
  });
}

function refreshBriefMode(form: HTMLFormElement): void {
  const segment = briefSegment(form);
  const business = form.querySelector<HTMLElement>('[data-brief-business]');
  const privatePane = form.querySelector<HTMLElement>('[data-brief-private]');
  if (business) business.hidden = segment !== 'business';
  if (privatePane) privatePane.hidden = segment !== 'private';
  syncBriefDistrict(form);

  const service = form.querySelector<HTMLSelectElement>('[data-brief-service]');
  if (!service) {
    refreshBriefDirection(form);
    return;
  }

  renderBriefServices(form, segment, service);

  const selected = service.selectedOptions[0];
  const needsSite = selected?.dataset.needsSite === 'true';
  const siteNote = form.querySelector<HTMLElement>('[data-brief-site-note]');
  const siteHint = form.querySelector<HTMLElement>('[data-brief-site-hint]');
  if (siteNote) siteNote.hidden = !needsSite;
  if (siteHint) siteHint.textContent = needsSite ? '— обязательна для этой услуги' : '— если есть';

  refreshBriefDirection(form);
}

function setBriefStep(form: HTMLFormElement, step: number): void {
  const next = Math.min(3, Math.max(1, step));
  form.dataset.step = String(next);

  form.querySelectorAll<HTMLElement>('[data-brief-step]').forEach((pane) => {
    pane.hidden = pane.dataset.briefStep !== String(next);
  });

  const back = form.querySelector<HTMLButtonElement>('[data-brief-back]');
  const nextButton = form.querySelector<HTMLButtonElement>('[data-brief-next]');
  const submit = form.querySelector<HTMLButtonElement>('[data-brief-submit]');
  const bar = form.querySelector<HTMLElement>('[data-brief-progress]');
  const label = form.querySelector<HTMLElement>('[data-brief-step-label]');
  const title = form.querySelector<HTMLElement>('[data-brief-step-title]');

  if (back) back.hidden = next === 1;
  if (nextButton) nextButton.hidden = next === 3;
  if (submit) submit.hidden = next !== 3;
  if (bar) bar.style.width = `${(next / 3) * 100}%`;
  if (label) label.textContent = `Шаг ${next} из 3`;
  if (title) title.textContent = BRIEF_STEP_TITLES[next - 1];
}

function briefValues(form: HTMLFormElement): Record<string, string> {
  const data = new FormData(form);
  const out: Record<string, string> = {};
  data.forEach((value, key) => {
    if (typeof value === 'string' && !['company', 'turnstileToken', 'ts', 'page'].includes(key)) {
      out[key] = value;
    }
  });
  return out;
}

function saveBriefDraft(form: HTMLFormElement): void {
  try {
    window.localStorage.setItem(
      BRIEF_STORAGE_KEY,
      JSON.stringify({ step: briefStep(form), values: briefValues(form) }),
    );
  } catch {
  }
}

function restoreBriefDraft(form: HTMLFormElement): boolean {
  let raw = '';
  try {
    raw = window.localStorage.getItem(BRIEF_STORAGE_KEY) ?? '';
  } catch {
    raw = '';
  }
  if (!raw) return false;

  try {
    const draft = JSON.parse(raw) as { step?: number; values?: Record<string, string> };
    const values = draft.values ?? {};
    for (const [key, value] of Object.entries(values)) {
      form
        .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${key}"]`)
        .forEach((field) => {
          if (field instanceof HTMLInputElement && (field.type === 'radio' || field.type === 'checkbox')) {
            field.checked = field.value === value;
          } else {
            field.value = value;
          }
        });
    }
    refreshBriefMode(form);
    setBriefStep(form, draft.step ?? 1);
    return true;
  } catch {
    return false;
  }
}

function clearBriefDraft(): void {
  try {
    window.localStorage.removeItem(BRIEF_STORAGE_KEY);
  } catch {
  }
}

function validateBriefStep(form: HTMLFormElement, step: number): boolean {
  const segment = briefSegment(form);
  let valid = true;

  const fail = (name: string, message: string): void => {
    setFieldError(form, name, message);
    valid = false;
  };

  if (step === 1) {
    const service = form.querySelector<HTMLSelectElement>('[data-brief-service]');
    const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
    if (!service?.value) fail('service', 'Выберите услугу — или пункт «Другое»');
    else setFieldError(form, 'service', '');
    if ((message?.value.trim().length ?? 0) < 5) fail('message', 'Опишите задачу хотя бы одним предложением');
    else setFieldError(form, 'message', '');
  }

  if (step === 2) {
    if (segment === 'business') {
      const direction = briefServiceDirection(form);
      const site = form.querySelector<HTMLInputElement>('[name="site"]');
      const service = form.querySelector<HTMLSelectElement>('[data-brief-service]');
      if (direction === 'it') {
        const scale = form.querySelector<HTMLSelectElement>('[name="scale"]');
        if (!scale?.value) fail('scale', 'Выберите масштаб — можно «Пока не знаю»');
        else setFieldError(form, 'scale', '');
      } else if (direction === 'design') {
        const hasBrand = form.querySelector<HTMLSelectElement>('[name="hasBrand"]');
        if (!hasBrand?.value) fail('hasBrand', 'Выберите вариант — можно «Нет», если фирстиля ещё нет');
        else setFieldError(form, 'hasBrand', '');
      }
      if (service?.selectedOptions[0]?.dataset.needsSite === 'true' && !(site?.value.trim())) {
        fail('site', 'Для SEO, рекламы, контента и SMM нужна ссылка на сайт или профиль');
      } else {
        setFieldError(form, 'site', '');
      }
    } else {
      const format = form.querySelector<HTMLSelectElement>('[name="format"]');
      const district = form.querySelector<HTMLInputElement>('[name="district"]');
      const urgency = form.querySelector<HTMLSelectElement>('[name="urgency"]');
      if (!format?.value) fail('format', 'Выберите формат');
      else setFieldError(form, 'format', '');
      if (format?.value === 'Выезд по Екатеринбургу') {
        if (!district?.value.trim()) fail('district', 'Укажите район — хотя бы примерно');
        else setFieldError(form, 'district', '');
      } else {
        setFieldError(form, 'district', '');
      }
      if (!urgency?.value) fail('urgency', 'Выберите срочность');
      else setFieldError(form, 'urgency', '');
    }
  }

  if (step === 3) {
    const name = form.querySelector<HTMLInputElement>('[name="name"]');
    const contact = form.querySelector<HTMLInputElement>('[name="contact"]');
    const consent = form.querySelector<HTMLInputElement>('[name="consent"]');
    if ((name?.value.trim().length ?? 0) < 2) fail('name', 'Напишите, как к вам обращаться');
    else setFieldError(form, 'name', '');
    const contactMessage = contactError(channelOf(form), contact?.value ?? '');
    if (contactMessage) fail('contact', contactMessage);
    else setFieldError(form, 'contact', '');
    if (!consent?.checked) fail('consent', 'Без согласия мы не можем принять заявку');
    else setFieldError(form, 'consent', '');
  }

  if (!valid) {
    const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    firstInvalid?.focus({ preventScroll: false });
  }

  return valid;
}

function showBriefSuccess(
  form: HTMLFormElement,
  payload: Record<string, unknown>,
  delivered: unknown,
): void {
  const body = form.querySelector<HTMLElement>('[data-brief-body]');
  const success = form.querySelector<HTMLElement>('[data-brief-success]');
  const error = form.querySelector<HTMLElement>('[data-brief-error]');
  if (body) body.hidden = true;
  if (error) error.hidden = true;
  if (success) success.hidden = false;

  const composition = form.querySelector<HTMLElement>('[data-brief-composition]');
  if (composition) {
    composition.textContent = [
      payload.service || 'услуга не выбрана',
      segmentLabel(payload.segment),
      channelLabel(payload.channel),
    ]
      .filter(Boolean)
      .join(' · ');
  }
  const delivery = form.querySelector<HTMLElement>('[data-brief-delivery]');
  if (delivery) delivery.textContent = deliveryLabel(delivered);
  const sla = form.querySelector<HTMLElement>('[data-brief-sla]');
  if (sla) sla.hidden = payload.segment !== 'private';
  const successText = form.querySelector<HTMLElement>('[data-brief-success-text]');
  if (successText && isQueuedDelivery(delivered)) {
    successText.textContent =
      'Бриф принят и передан в сервис доставки. Ответим в течение 15 минут в рабочее время. Если ответа нет, продублируйте заявку в Telegram — текст уже готов.';
  }

  setFormState(form, 'success');
  reachGoal('lead_submit');
  success?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  success?.focus({ preventScroll: true });
}

function showBriefError(form: HTMLFormElement, text: string): void {
  const body = form.querySelector<HTMLElement>('[data-brief-body]');
  const success = form.querySelector<HTMLElement>('[data-brief-success]');
  const error = form.querySelector<HTMLElement>('[data-brief-error]');
  const errorText = form.querySelector<HTMLElement>('[data-brief-error-text]');
  if (body) body.hidden = true;
  if (success) success.hidden = true;
  if (errorText) errorText.textContent = text;
  if (error) error.hidden = false;
  setFormState(form, 'error');
  error?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
  error?.focus({ preventScroll: true });
}

async function submitBrief(form: HTMLFormElement): Promise<void> {
  if (form.dataset.state === 'loading') return;

  let step = 1;
  for (; step <= 3; step += 1) {
    if (!validateBriefStep(form, step)) {
      setBriefStep(form, step);
      break;
    }
  }
  if (step <= 3) return;

  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  const token = form.querySelector<HTMLInputElement>('[name="turnstileToken"]');
  const service = form.querySelector<HTMLSelectElement>('[data-brief-service]');
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]');
  const name = form.querySelector<HTMLInputElement>('[name="name"]');
  const contact = form.querySelector<HTMLInputElement>('[name="contact"]');
  const consent = form.querySelector<HTMLInputElement>('[name="consent"]');

  refreshFillStart(form);
  if (page) page.value = `${window.location.pathname}${window.location.search}`;

  if (form.dataset.turnstileSitekey && token && !token.value) {
    showBriefError(form, 'Подтвердите, что вы не робот, и попробуйте снова.');
    return;
  }

  const segment = briefSegment(form);
  const payload: Record<string, unknown> = {
    id: leadIdFor(form, 'brief'),
    kind: 'brief',
    segment,
    name: name?.value.trim() ?? '',
    contact: contact?.value.trim() ?? '',
    channel: channelOf(form),
    service: service?.selectedOptions[0]?.textContent?.trim() ?? '',
    serviceSlug: service?.value ?? '',
    message: message?.value.trim() ?? '',
    consent: Boolean(consent?.checked),
    company: '',
    ts: Number(ts?.value ?? 0),
    page: page?.value ?? window.location.pathname,
    turnstileToken: token?.value ?? '',
  };

  const formatValue = form.querySelector<HTMLSelectElement>('[name="format"]')?.value ?? '';
  const privateOnlyKeys = ['format', 'district', 'urgency'];
  const businessOnlyKeys = ['scale', 'site', 'budget', 'deadline', 'hasBrand', 'references', 'socialLinks'];
  for (const key of [...businessOnlyKeys, ...privateOnlyKeys]) {
    const field = form.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${key}"]`);
    if (!field || field.disabled || !field.value) continue;
    if (segment === 'private' && businessOnlyKeys.includes(key)) continue;
    if (segment === 'business' && privateOnlyKeys.includes(key)) continue;
    if (key === 'district' && formatValue !== 'Выезд по Екатеринбургу') continue;
    payload[key] = field.value;
  }

  const leadText = buildLeadText(payload);
  applyLeadText(form, leadText);
  saveBriefDraft(form);

  setFormState(form, 'loading');
  const result = await deliverLead(form, payload);

  if (result.ok) {
    clearBriefDraft();
    showBriefSuccess(form, payload, result.delivered);
    return;
  }

  showBriefError(
    form,
    'Сервер не подтвердил доставку. Данные сохранены: скопируйте текст заявки или отправьте его в Telegram либо письмом — вводить заново не нужно.',
  );
}

function initBriefForm(form: HTMLFormElement, signal: AbortSignal): void {
  const ts = form.querySelector<HTMLInputElement>('[name="ts"]');
  const page = form.querySelector<HTMLInputElement>('[name="page"]');
  if (ts) ts.value = String(Date.now());
  if (page) page.value = `${window.location.pathname}${window.location.search}`;

  const restored = restoreBriefDraft(form);
  refreshBriefMode(form);
  applyChannel(form);

  const params = new URLSearchParams(window.location.search);
  const requested = restored ? null : params.get('service');
  const requestedSegment = restored ? null : params.get('segment');
  const service = form.querySelector<HTMLSelectElement>('[data-brief-service]');

  if (requestedSegment === 'private' || requestedSegment === 'business') {
    const radio = form.querySelector<HTMLInputElement>(`[name="segment"][value="${requestedSegment}"]`);
    if (radio) radio.checked = true;
    refreshBriefMode(form);
  }

  if (requested && service) {
    const templates = getBriefServiceTemplates(service);
    const option = templates.groups
      .flatMap((group) => group.options)
      .find((item) => item.value === requested);
    if (option) {
      const segments = (option.dataset.segment ?? '').split(' ');
      if (!segments.includes(briefSegment(form))) {
        const nextSegment = segments.includes('business') ? 'business' : 'private';
        const radio = form.querySelector<HTMLInputElement>(
          `[name="segment"][value="${nextSegment}"]`,
        );
        if (radio) radio.checked = true;
      }
      refreshBriefMode(form);
      service.value = requested;
      refreshBriefMode(form);
      saveBriefDraft(form);
    }
  }

  if (!form.dataset.step) setBriefStep(form, 1);

  form.querySelectorAll<HTMLInputElement>('[name="segment"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      refreshBriefMode(form);
      saveBriefDraft(form);
    }, { signal });
  });

  form.querySelector<HTMLSelectElement>('[name="format"]')?.addEventListener(
    'change',
    () => {
      syncBriefDistrict(form);
      saveBriefDraft(form);
    },
    { signal },
  );

  service?.addEventListener(
    'change',
    () => {
      const option = service.selectedOptions[0];
      const segments = (option?.dataset.segment ?? '').split(' ');
      if (segments.length === 1) {
        const radio = form.querySelector<HTMLInputElement>(`[name="segment"][value="${segments[0]}"]`);
        if (radio) radio.checked = true;
      }
      refreshBriefMode(form);
      setFieldError(form, 'service', '');
      saveBriefDraft(form);
    },
    { signal },
  );

  form.addEventListener('input', () => saveBriefDraft(form), { signal });
  form.addEventListener('change', () => saveBriefDraft(form), { signal });

  form.querySelector<HTMLButtonElement>('[data-brief-next]')?.addEventListener(
    'click',
    () => {
      if (!validateBriefStep(form, briefStep(form))) return;
      setBriefStep(form, briefStep(form) + 1);
      saveBriefDraft(form);
      form.querySelector<HTMLElement>('[data-brief-step]:not([hidden])')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    },
    { signal },
  );

  form.querySelector<HTMLButtonElement>('[data-brief-back]')?.addEventListener(
    'click',
    () => {
      setBriefStep(form, briefStep(form) - 1);
      saveBriefDraft(form);
    },
    { signal },
  );

  initTurnstile(form);
}

if (!ivaWindow.__ivaBooted) {
  ivaWindow.__ivaBooted = true;
  document.addEventListener('astro:page-load', init);

  if (document.readyState === 'complete') {
    init();
  }
}
