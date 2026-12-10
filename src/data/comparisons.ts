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
    title: 'Сравнить рекламу, контент и соцсети, SEO и Авито',
    lead:
      'Похожие названия — разные задачи. Ниже видно, что входит в каждую услугу, чего в ней нет и когда её брать. Цены «от» — порог входа, точная смета — после брифа.',
    serviceSlugs: ['ads', 'smm', 'seo', 'avito'],
    rows: [
      {
        label: 'Что входит',
        values: {
          ads: 'Яндекс Директ и другие каналы, семантика, объявления, воронка, цели и аналитика, контроль бюджета',
          smm: 'Стратегия, оформление профиля, контент-план, тексты, визуалы, посты, сторис, видео, отчёты',
          seo: 'Семантическое ядро, технический аудит, оптимизация страниц, локальное SEO',
          avito: 'Оформление профиля и витрины, тексты объявлений, стратегия размещения, отзывы',
        },
      },
      {
        label: 'Чего нет',
        values: {
          ads: 'Производства сайта, контента и фотосъёмки — работаем с тем, что есть, или считаем отдельно',
          smm: 'Гарантии охватов и подписчиков. Рекламный бюджет не входит',
          seo: 'Гарантии конкретных позиций — зависит от алгоритмов и конкурентов',
          avito: 'Собственного сайта и рекламы в поиске — это отдельные услуги',
        },
      },
      {
        label: 'Результат',
        values: {
          ads: 'Заявки из рекламы и понятная стоимость обращения',
          smm: 'Живой профиль с понятными рубриками и регулярным контентом',
          seo: 'Целевой трафик из поиска, который накапливается со временем',
          avito: 'Понятная витрина и больше обращений без пустых вопросов',
        },
      },
      {
        label: 'Кому подходит',
        values: {
          ads: 'Тем, кого уже ищут в поиске, картах и соцсетях',
          smm: 'Тем, кто продаёт через соцсети и хочет вести профиль системно',
          seo: 'Компаниям с сайтом, которым нужен долгий поисковый трафик',
          avito: 'Локальным товарам, услугам и частным продавцам',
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
