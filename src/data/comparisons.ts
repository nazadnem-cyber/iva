import type { Service } from './services';
import { serviceBySlug } from './services';

export type ComparisonKind = 'marketing' | 'web';

export interface ComparisonRow {
  label: string;
  /** Значения по слагам услуг. Для строк цены и оплаты берутся из коллекции. */
  values?: Record<string, string>;
  /** Подставить цену «от» из коллекции услуг. */
  price?: boolean;
  /** Подставить формат оплаты из коллекции услуг. */
  unit?: boolean;
}

export interface Comparison {
  kind: ComparisonKind;
  title: string;
  lead: string;
  serviceSlugs: string[];
  rows: ComparisonRow[];
}

export const comparisons: Record<ComparisonKind, Comparison> = {
  marketing: {
    kind: 'marketing',
    title: 'Сравнить контент, соцсети, рекламу и продвижение',
    lead:
      'Похожие названия — разные задачи. Ниже видно, что входит в каждую услугу, чего в ней нет и когда её брать. Цены «от» — порог входа, точная смета — после брифа.',
    serviceSlugs: ['content-management', 'smm', 'ads', 'promotion'],
    rows: [
      {
        label: 'Что входит',
        values: {
          'content-management': 'Контент-план, тексты, визуалы, публикация, ответы на комментарии',
          smm: 'Стратегия, оформление профиля, посты, сторис, короткие видео, отчёты',
          ads: 'Семантика, объявления, цели и аналитика, еженедельный контроль бюджета',
          promotion: 'Медийная и performance-реклама, соцсети, отзывы и репутация, аналитика обращений',
        },
      },
      {
        label: 'Чего нет',
        values: {
          'content-management': 'Настройки рекламы и SEO-продвижения — подключаются отдельно',
          smm: 'Гарантии охватов и позиций. Рекламный бюджет не входит',
          ads: 'Производства сайта, контента и фотосъёмки — работаем с тем, что есть',
          promotion: 'Полного цикла создания сайта — это отдельная услуга',
        },
      },
      {
        label: 'Результат',
        values: {
          'content-management': 'Регулярный контент в едином стиле и без простоев',
          smm: 'Живой профиль с понятными рубриками и обратной связью',
          ads: 'Заявки из рекламы и понятная стоимость обращения',
          promotion: 'Связанная воронка из нескольких каналов, а не отдельные охваты',
        },
      },
      {
        label: 'Кому подходит',
        values: {
          'content-management': 'Бизнесу, экспертам и блогерам, которым нужна регулярность',
          smm: 'Тем, кто продаёт через соцсети и хочет вести профиль системно',
          ads: 'Тем, кого уже ищут в поиске и на картах',
          promotion: 'Тем, кому нужен рост обращений из нескольких каналов',
        },
      },
      { label: 'Цена «от»', price: true },
      { label: 'Формат оплаты', unit: true },
    ],
  },
  web: {
    kind: 'web',
    title: 'Сайт для эксперта или сайт для бизнеса',
    lead:
      'Обе услуги — про сайт, но объём и задача разные. Сравните, что входит, сколько занимает запуск и кому какой формат подходит.',
    serviceSlugs: ['expert-site', 'web-development'],
    rows: [
      {
        label: 'Задача',
        values: {
          'expert-site': 'Понятно рассказать об услуге и принимать записи',
          'web-development': 'Собирать заявки из поиска и рекламы, объяснять продукт',
        },
      },
      {
        label: 'Объём',
        values: {
          'expert-site': 'Одна страница или небольшая визитка: услуги, цены, отзывы, запись',
          'web-development': 'Лендинг или многостраничный сайт с несколькими разделами',
        },
      },
      {
        label: 'Дизайн',
        values: {
          'expert-site': 'Аккуратный адаптивный дизайн на основе готовой структуры',
          'web-development': 'Индивидуальный дизайн под бренд и задачу',
        },
      },
      {
        label: 'Функциональность',
        values: {
          'expert-site': 'Форма записи, мессенджеры, базовая SEO-настройка и аналитика',
          'web-development': 'Аналитика, формы, SEO-база, техническая оптимизация, интеграции',
        },
      },
      {
        label: 'Срок',
        values: {
          'expert-site': '1–2 недели',
          'web-development': '3–6 недель',
        },
      },
      { label: 'Цена «от»', price: true },
      {
        label: 'Кому подходит',
        values: {
          'expert-site': 'Мастерам, репетиторам, психологам, фотографам, самозанятым',
          'web-development': 'Компаниям, локальным брендам и экспертам с ростом',
        },
      },
    ],
  },
};

export function comparisonServices(kind: ComparisonKind): Service[] {
  return comparisons[kind].serviceSlugs
    .map((slug) => serviceBySlug(slug))
    .filter((service): service is Service => Boolean(service));
}

export function comparisonForService(slug: string): ComparisonKind | undefined {
  const service = serviceBySlug(slug);
  return service?.comparison;
}
