import type { Service } from './services';

export const DESCRIPTION_MAX = 160;

const numberFormat = new Intl.NumberFormat('ru-RU');

export function formatPriceValue(value: number): string {
  return numberFormat.format(value).replace(/\u00A0/g, ' ');
}

function priceForTitle(service: Service): string {
  if (service.unit === 'мес') return `${formatPriceValue(service.priceValue)} ₽/мес`;
  return service.priceFrom;
}

// Страховка: description в мета-теге не длиннее 160 знаков.
export function clampDescription(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= DESCRIPTION_MAX) return clean;

  const cut = clean.slice(0, DESCRIPTION_MAX - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const head = lastSpace > 80 ? cut.slice(0, lastSpace) : cut;
  return `${head.replace(/[.,;:\s]+$/, '')}…`;
}

export function serviceSeoTitle(service: Service): string {
  const isLocal = service.geography.startsWith('Екатеринбург');
  const forPrivate = service.segments.includes('private');

  // B2C: локальные услуги — «в Екатеринбурге», выездные — «выезд сегодня».
  if (forPrivate && isLocal) {
    if (service.visit) {
      return `${service.title} в Екатеринбурге — выезд сегодня, от ${service.priceFrom} | IVA`;
    }
    return `${service.title} в Екатеринбурге — от ${service.priceFrom} | IVA`;
  }

  // Удалённая B2C-услуга (сайт для эксперта).
  if (service.segment === 'private') {
    return `${service.title} — от ${service.priceFrom} | IVA`;
  }

  // B2B: «под ключ» + бренд и направления.
  return `${service.title} под ключ — от ${priceForTitle(service)} | IVA — ИТ и маркетинг`;
}

export function serviceSeo(
  service: Service,
  content: { seoDescription: string },
): { title: string; description: string } {
  return {
    title: serviceSeoTitle(service),
    description: clampDescription(content.seoDescription),
  };
}
