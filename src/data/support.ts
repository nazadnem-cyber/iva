import site from './site.json';
import { formatPriceValue } from './seo';
import { serviceBySlug, serviceTitle, type AudienceFilter, type AudienceId } from './services';

// Единые конфиг-параметры из src/data/site.json:
// discountPercent — скидка на весь чек при заказе двух и более услуг,
// packageDiscountPercent — скидка пакета внутри абонемента,
// hummingbirdDiscountPercent — скидка за пойманную птичку (суммируется с остальными).
function readPercent(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 && parsed < 100 ? parsed : fallback;
}

export const DISCOUNT_PERCENT = readPercent(site.discountPercent, 20);
export const DISCOUNT_LABEL = `−${DISCOUNT_PERCENT}%`;
export const DISCOUNT_TERMS = 'на весь чек при заказе двух и более услуг';

export const PACKAGE_DISCOUNT_PERCENT = readPercent(site.packageDiscountPercent, 30);
export const PACKAGE_DISCOUNT_LABEL = `−${PACKAGE_DISCOUNT_PERCENT}%`;

export const HUMMINGBIRD_DISCOUNT_PERCENT = readPercent(site.hummingbirdDiscountPercent, 10);
export const HUMMINGBIRD_DISCOUNT_LABEL = `−${HUMMINGBIRD_DISCOUNT_PERCENT}%`;

export const SUPPORT_PRICE_ON_REQUEST = 'Стоимость — по запросу';

export type SupportPackageId = 'home' | 'office' | 'combined' | 'custom' | 'individual';
export type SupportPackageUnit = 'мес' | 'запуск' | 'запрос';
export type SupportAccent = 'design' | 'it' | 'marketing' | 'mixed' | 'custom';

export interface SupportPackageItem {
  slug: string;
  quantity: number;
}

interface SupportPackageDefinition {
  id: SupportPackageId;
  audience: AudienceId | 'all';
  audienceLabel: string;
  name: string;
  tagline: string;
  accent: SupportAccent;
  icon: string;
  includes: string[];
  items: SupportPackageItem[];
  unit: SupportPackageUnit;
  onRequest?: boolean;
  message?: string;
}

export interface SupportPriceItem {
  slug: string;
  title: string;
  href: string;
  quantity: number;
  unitPrice: number;
  total: number;
  totalLabel: string;
}

export interface SupportPackageView extends Omit<SupportPackageDefinition, 'items' | 'message'> {
  hrefId: string;
  priceItems: SupportPriceItem[];
  serviceSlugs: string[];
  basePrice: number | null;
  discountAmount: number | null;
  price: number | null;
  basePriceLabel: string;
  discountAmountLabel: string;
  priceLabel: string;
  isOnRequest: boolean;
  waHref: string;
  tgHref: string;
  message: string;
}

// Состав и цены пакетов собраны из открытого каталога src/data/services.ts:
// база = сумма услуг «по отдельности», цена пакета = база − packageDiscountPercent.
// TODO(owner): подтвердить состав и цены пакетов после запуска; цифры пересчитаются автоматически.
const packageDefinitions: SupportPackageDefinition[] = [
  {
    id: 'home',
    audience: 'private',
    audienceLabel: 'Частным клиентам',
    name: 'Домашний',
    tagline: 'Компьютер, ноутбук и Wi-Fi под присмотром — мастер приезжает, когда нужен',
    accent: 'design',
    icon: 'home',
    includes: [
      '2 выезда мастера в месяц: диагностика, чистка, ремонт и настройка компьютера или ноутбука.',
      'Wi-Fi и домашняя сеть: роутер, повторители, подключение ТВ, принтера и умных устройств.',
      'Установка и настройка программ: Windows, Office, антивирус, драйверы и обновления.',
      'Подсказки в мессенджере между выездами — что проверить и как быстро решить вопрос.',
      'Ответ в течение 15 минут в рабочее время и гарантия 30 дней на работы.',
    ],
    items: [
      { slug: 'home-computer-help', quantity: 2 },
      { slug: 'wifi-network', quantity: 1 },
      { slug: 'software-setup', quantity: 1 },
    ],
    unit: 'мес',
  },
  {
    id: 'office',
    audience: 'business',
    audienceLabel: 'Бизнесу',
    name: 'Офисный',
    tagline: 'ИТ-поддержка офиса или магазина без штатного сисадмина',
    accent: 'it',
    icon: 'briefcase',
    includes: [
      'До 5 рабочих мест: удалённая поддержка и выезды по Екатеринбургу и Свердловской области.',
      'Диагностика и настройка техники: ПК, принтеры, сканеры, кассы и торговое оборудование.',
      'Wi-Fi и локальная сеть: стабильное покрытие, гостевая сеть, права доступа.',
      'Установка и обновление ПО, драйверов и антивируса; помощь сотрудникам в рабочее время.',
      'Договор и закрывающие документы, ответ за 15 минут, гарантия 30 дней на работы.',
    ],
    items: [
      { slug: 'it-support', quantity: 5 },
      { slug: 'equipment-diagnostics', quantity: 1 },
      { slug: 'wifi-network', quantity: 1 },
      { slug: 'software-setup', quantity: 1 },
    ],
    unit: 'мес',
  },
  {
    id: 'combined',
    audience: 'business',
    audienceLabel: 'Бизнесу',
    name: 'Комбинированный',
    tagline: 'Техника и продвижение в одном пакете: ИТ-поддержка плюс реклама и соцсети',
    accent: 'marketing',
    icon: 'layers',
    includes: [
      'ИТ-поддержка до 3 рабочих мест: удалённо и с выездом по Екатеринбургу и области.',
      'Реклама: Яндекс Директ, ретаргетинг и другие каналы, цели и аналитика до заявок.',
      'Контент и SMM: стратегия, контент-план, тексты, визуалы, публикации и ответы на комментарии.',
      'Дизайн для соцсетей и рекламы: шаблоны, обложки и баннеры в едином стиле.',
      'Ежемесячный разбор стоимости заявки и корректировка плана; работы по договору.',
    ],
    items: [
      { slug: 'it-support', quantity: 3 },
      { slug: 'ads', quantity: 1 },
      { slug: 'smm', quantity: 1 },
      { slug: 'social-design', quantity: 1 },
    ],
    unit: 'мес',
  },
  {
    id: 'custom',
    audience: 'all',
    audienceLabel: 'Бизнесу и частным клиентам',
    name: 'Сборный',
    tagline: 'Соберите свой пакет из любых услуг каталога — скидка пакета на весь состав',
    accent: 'mixed',
    icon: 'sparkle',
    includes: [
      'Любые услуги каталога в одном пакете: сайт, реклама, SMM, бренд, мерч и техника.',
      'Типовой состав «Старт продаж»: сайт, фирменный стиль, креативы для соцсетей и первый месяц рекламы.',
      'Один договор, один ответственный и общий план работ — без пересказов задачи между подрядчиками.',
      'Скидка пакета на весь состав; смету и сроки фиксируем до старта работ.',
      'Работы по договору, чек и гарантия 30 дней; рекламный бюджет и тиражи оплачиваются отдельно.',
    ],
    items: [
      { slug: 'web-development', quantity: 1 },
      { slug: 'branding', quantity: 1 },
      { slug: 'ads', quantity: 1 },
      { slug: 'social-design', quantity: 1 },
    ],
    unit: 'запуск',
  },
  {
    id: 'individual',
    audience: 'all',
    audienceLabel: 'Бизнесу и частным клиентам',
    name: 'По запросу',
    tagline: 'Индивидуальный пакет под состав и объём задач',
    accent: 'custom',
    icon: 'message',
    includes: [
      'Несколько точек, филиалов или большой парк техники — объём и график подстраиваем под вас.',
      'Нестандартные задачи: тиражи мерча, интеграции, несколько сайтов, длинные рекламные кампании.',
      'Состав собираем из любых направлений: ИТ, маркетинг, дизайн — без лишних услуг в смете.',
      'Цену считаем после короткого брифа: она зависит от состава, объёма и срочности.',
      'Ответ за 15 минут, договор, чек и гарантия 30 дней на работы.',
    ],
    items: [],
    unit: 'запрос',
    onRequest: true,
    message:
      'Здравствуйте! Нужен индивидуальный расчёт абонемента. Расскажу о задаче, составе и объёме — сориентируйте по стоимости.',
  },
];

function formatRub(value: number): string {
  return `${formatPriceValue(value)} ₽`;
}

function formatPackagePrice(value: number, unit: SupportPackageUnit, withFrom: boolean): string {
  const suffix = unit === 'мес' ? '/мес' : unit === 'запуск' ? ' за запуск' : '';
  return `${withFrom ? 'от ' : ''}${formatRub(value)}${suffix}`;
}

function buildPackage(definition: SupportPackageDefinition): SupportPackageView {
  const audience: AudienceFilter = definition.audience;
  const priceItems = definition.items.flatMap((item) => {
    const service = serviceBySlug(item.slug);
    if (!service) return [];
    const total = service.priceValue * item.quantity;
    return [
      {
        slug: service.slug,
        title: serviceTitle(service, audience),
        href: `/services/${service.slug}/`,
        quantity: item.quantity,
        unitPrice: service.priceValue,
        total,
        totalLabel: formatRub(total),
      },
    ];
  });

  const isOnRequest = definition.onRequest === true || priceItems.length === 0;
  const basePrice = isOnRequest ? null : priceItems.reduce((sum, item) => sum + item.total, 0);
  const price =
    basePrice === null
      ? null
      : Math.round(basePrice * (1 - PACKAGE_DISCOUNT_PERCENT / 100));
  const discountAmount = basePrice !== null && price !== null ? basePrice - price : null;

  const basePriceLabel =
    basePrice === null ? '' : formatPackagePrice(basePrice, definition.unit, false);
  const priceLabel =
    price === null
      ? 'по запросу'
      : formatPackagePrice(price, definition.unit, true);
  const discountAmountLabel =
    discountAmount === null ? '' : formatPackagePrice(discountAmount, definition.unit, false);

  const serviceSlugs = Array.from(new Set(priceItems.map((item) => item.slug)));
  const message =
    definition.message ??
    `Здравствуйте! Интересует абонемент «${definition.name}» (${priceLabel}). Расскажите, как его подключить.`;

  return {
    ...definition,
    hrefId: `package-${definition.id}`,
    priceItems,
    serviceSlugs,
    basePrice,
    discountAmount,
    price,
    basePriceLabel,
    discountAmountLabel,
    priceLabel,
    isOnRequest,
    waHref: `${site.whatsappUrl}?text=${encodeURIComponent(message)}`,
    tgHref: site.telegramUrl,
    message,
  };
}

export const supportPackages: SupportPackageView[] = packageDefinitions.map(buildPackage);
