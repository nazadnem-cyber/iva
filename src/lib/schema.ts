import site from '../data/site.json';
import type { Service } from '../data/services';

type Schema = Record<string, unknown>;

const base = import.meta.env.BASE_URL;

function siteRoot(baseUrl: URL | string): string {
  return new URL(base, String(baseUrl)).href.replace(/\/+$/, '');
}

function areaServed(): Schema[] {
  return [
    { '@type': 'City', name: site.city },
    { '@type': 'AdministrativeArea', name: site.regionName },
    { '@type': 'Country', name: site.region },
  ];
}

function audienceLabel(service: Service): string {
  if (service.segments.length > 1) return 'Бизнесу и частным клиентам';
  return service.segments[0] === 'private' ? 'Частным клиентам' : 'Бизнесу';
}

function offerSchema(service: Service, url: string): Schema {
  return {
    '@type': 'Offer',
    priceCurrency: 'RUB',
    price: service.priceValue,
    minPrice: service.priceValue,
    description: `от ${service.priceFrom}`,
    availability: 'https://schema.org/InStock',
    url,
    ...(service.unit === 'мес'
      ? {
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: service.priceValue,
            minPrice: service.priceValue,
            priceCurrency: 'RUB',
            unitCode: 'MON',
            billingIncrement: 1,
          },
        }
      : {}),
  };
}

// Организация (бренд IVA) — базовая разметка для всех страниц.
export function organizationSchema(baseUrl: URL | string): Schema {
  const root = siteRoot(baseUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${root}#organization`,
    name: site.brand,
    legalName: site.legalName,
    alternateName: site.legalName,
    description: site.description,
    slogan: site.slogan,
    url: `${root}/`,
    logo: new URL(`${base}apple-touch-icon.png`, String(baseUrl)).href,
    image: new URL(`${base}og.png`, String(baseUrl)).href,
    telephone: site.phoneHref,
    email: site.email,
    founder: {
      '@type': 'Person',
      name: site.founder,
    },
    taxID: site.inn,
    identifier: [
      { '@type': 'PropertyValue', name: 'ИНН', value: site.inn },
      { '@type': 'PropertyValue', name: 'ОГРНИП', value: site.ogrnip },
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'RU',
      addressRegion: site.regionName,
      addressLocality: site.city,
    },
    areaServed: areaServed(),
    knowsAbout: [
      'компьютерная помощь на дому',
      'ремонт компьютеров и ноутбуков',
      'настройка Wi-Fi',
      'восстановление данных',
      'ИТ-поддержка',
      'ремонт торгового оборудования',
      'создание сайтов',
      'сайт для самозанятого',
      'SEO',
      'контент и SMM',
      'Яндекс Директ',
      'реклама и продвижение',
      'продвижение на Авито',
      'фирменный стиль',
      'мерч',
      'кастомизация одежды и обуви',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: site.phoneHref,
        email: site.email,
        contactType: 'customer service',
        availableLanguage: ['ru'],
        areaServed: 'RU',
      },
    ],
    sameAs: site.sameAs,
  };
}

// Локальный бизнес — только на B2C-страницах (выездной мастер в Екатеринбурге).
export function localBusinessSchema(baseUrl: URL | string): Schema {
  const root = siteRoot(baseUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${root}#localbusiness`,
    name: `${site.brand} — компьютерная помощь на дому`,
    description:
      'Выездной компьютерный мастер в Екатеринбурге и Свердловской области: ремонт компьютеров и ноутбуков, настройка Wi-Fi и программ, восстановление данных.',
    url: `${root}/`,
    image: new URL(`${base}og.png`, String(baseUrl)).href,
    logo: new URL(`${base}apple-touch-icon.png`, String(baseUrl)).href,
    telephone: site.phoneHref,
    email: site.email,
    priceRange: '₽₽',
    currenciesAccepted: 'RUB',
    paymentAccepted: 'Наличные, банковская карта, безналичный расчёт',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'RU',
      addressRegion: site.regionName,
      addressLocality: site.city,
    },
    areaServed: [
      { '@type': 'City', name: site.city },
      { '@type': 'AdministrativeArea', name: site.regionName },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '23:00',
      },
    ],
    founder: {
      '@type': 'Person',
      name: site.founder,
    },
    parentOrganization: {
      '@id': `${root}#organization`,
    },
    sameAs: site.sameAs,
  };
}

export function websiteSchema(baseUrl: URL | string): Schema {
  const root = siteRoot(baseUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${root}#website`,
    url: `${root}/`,
    name: site.brand,
    alternateName: site.legalName,
    description: site.description,
    inLanguage: 'ru-RU',
    publisher: {
      '@id': `${root}#organization`,
    },
  };
}

export function faqSchema(items: Array<{ question: string; answer: string }>): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbSchema(
  baseUrl: URL | string,
  items: Array<{ label: string; href: string }>,
): Schema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: new URL(`${base}${item.href.replace(/^\//, '')}`, baseUrl).href,
    })),
  };
}

export function servicesSchema(baseUrl: URL | string, services: Service[]): Schema {
  const root = siteRoot(baseUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Услуги IVA',
    itemListElement: services.map((service, index) => {
      const url = new URL(`${base}services/${service.slug}/`, String(baseUrl)).href;

      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Service',
          name: service.title,
          description: service.description,
          serviceType: service.title,
          url,
          audience: {
            '@type': 'Audience',
            audienceType: audienceLabel(service),
          },
          areaServed: areaServed(),
          provider: {
            '@type': 'Organization',
            '@id': `${root}#organization`,
            name: site.brand,
            url: `${root}/`,
            telephone: site.phoneHref,
            email: site.email,
          },
          offers: offerSchema(service, url),
        },
      };
    }),
  };
}

export function servicePageSchema(options: {
  baseUrl: URL | string;
  service: Service;
  content: { h1: string; seoDescription: string; keywords: string[] };
}): Schema {
  const root = siteRoot(options.baseUrl);
  const url = new URL(`${base}services/${options.service.slug}/`, String(options.baseUrl)).href;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: options.service.title,
    serviceType: options.service.title,
    description: options.content.seoDescription,
    url,
    category: options.service.direction,
    keywords: options.content.keywords.join(', '),
    audience: {
      '@type': 'Audience',
      audienceType: audienceLabel(options.service),
    },
    areaServed: areaServed(),
    provider: {
      '@type': 'Organization',
      '@id': `${root}#organization`,
      name: site.brand,
      url: `${root}/`,
      telephone: site.phoneHref,
      email: site.email,
    },
    offers: offerSchema(options.service, url),
  };
}

export function articleSchema(options: {
  baseUrl: URL | string;
  title: string;
  description: string;
  date: Date;
  tag: string;
  slug: string;
}): Schema {
  const root = siteRoot(options.baseUrl);
  const url = new URL(`${base}blog/${options.slug}/`, String(options.baseUrl)).href;
  const image = new URL(`${base}og.png`, String(options.baseUrl)).href;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: options.title,
    description: options.description,
    datePublished: options.date.toISOString(),
    dateModified: options.date.toISOString(),
    inLanguage: 'ru-RU',
    articleSection: options.tag,
    keywords: [options.tag, 'малый бизнес', 'IVA'].join(', '),
    image,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    isPartOf: {
      '@id': `${root}#website`,
    },
    author: {
      '@type': 'Person',
      name: site.founder,
      url: `${root}/about/`,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${root}#organization`,
      name: site.brand,
      url: `${root}/`,
      logo: {
        '@type': 'ImageObject',
        url: new URL(`${base}apple-touch-icon.png`, String(options.baseUrl)).href,
        width: 180,
        height: 180,
      },
    },
  };
}

export function newsListSchema(
  baseUrl: URL | string,
  posts: Array<{ title: string; description: string; date: Date; slug: string }>,
): Schema {
  const root = siteRoot(baseUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${root}/blog/#blog`,
    name: `Блог ${site.brand}`,
    description: 'Практические заметки об ИТ, маркетинге и дизайне для малого бизнеса.',
    url: `${root}/blog/`,
    inLanguage: 'ru-RU',
    publisher: {
      '@id': `${root}#organization`,
    },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      url: `${root}/blog/${post.slug}/`,
      datePublished: post.date.toISOString(),
      author: {
        '@type': 'Person',
        name: site.founder,
      },
    })),
  };
}
