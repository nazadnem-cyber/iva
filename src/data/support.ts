import site from './site.json';
import type { AudienceId } from './services';

// Единый конфиг скидки: меняется в src/data/site.json → discountPercent.
const configuredDiscount = Number(site.discountPercent);
export const DISCOUNT_PERCENT =
  Number.isFinite(configuredDiscount) && configuredDiscount > 0 ? configuredDiscount : 10;
export const DISCOUNT_LABEL = `−${DISCOUNT_PERCENT}%`;

export const SUPPORT_PRICE_ON_REQUEST = 'Стоимость — по запросу';

export interface SupportPackage {
  id: 'home' | 'office';
  audience: AudienceId;
  audienceLabel: string;
  name: string;
  tagline: string;
  accent: 'design' | 'it';
  icon: string;
  includes: string[];
  /** Услуги из каталога src/data/services.ts, которые закрывает пакет. */
  serviceSlugs: string[];
  /** Текст для WhatsApp — подставляется в ?text=. */
  message: string;
}

// TODO(owner): подтвердить состав и стоимость пакетов «Домашний» и «Офисный».
// Цены не выдумываем: на странице указано «Стоимость — по запросу», CTA ведёт в мессенджер.
export const supportPackages: SupportPackage[] = [
  {
    id: 'home',
    audience: 'private',
    audienceLabel: 'Частным клиентам',
    name: 'Домашний',
    tagline: 'Чтобы компьютер, ноутбук и Wi-Fi работали, а не ждали «когда-нибудь»',
    accent: 'design',
    icon: 'home',
    includes: [
      'Выездная диагностика и ремонт компьютеров и ноутбуков по Екатеринбургу и Свердловской области.',
      'Настройка Wi-Fi, роутера и программ: Windows, Office, антивирус.',
      'Помощь с восстановлением данных: диагностика носителя и оценка шансов.',
      'Консультации по телефону и в мессенджере: подскажем, что проверить до выезда.',
      'Ответ в течение 15 минут в рабочее время и гарантия 30 дней на работы.',
    ],
    serviceSlugs: ['home-computer-help', 'computer-repair', 'wifi-network', 'software-setup', 'data-recovery'],
    message:
      'Здравствуйте! Интересует абонемент «Домашний». Расскажите, что входит в пакет и сколько он стоит.',
  },
  {
    id: 'office',
    audience: 'business',
    audienceLabel: 'Бизнесу',
    name: 'Офисный',
    tagline: 'ИТ-поддержка без штатного сисадмина — для офиса, магазина или салона',
    accent: 'it',
    icon: 'briefcase',
    includes: [
      'ИТ-поддержка рабочих мест: удалённо и с выездом по Екатеринбургу и Свердловской области.',
      'Диагностика и настройка оборудования: принтеры, кассы, сканеры, комплектующие.',
      'Настройка сети и Wi-Fi в офисе или магазине, подбор техники под задачу.',
      'Работы по договору: фиксируем объём и сроки, выдаём закрывающие документы.',
      'Ответ в течение 15 минут в рабочее время и гарантия 30 дней на работы.',
    ],
    serviceSlugs: ['it-support', 'equipment-diagnostics', 'wifi-network', 'software-setup', 'hardware-selection'],
    message:
      'Здравствуйте! Интересует абонемент «Офисный». Расскажите, что входит в пакет и сколько он стоит.',
  },
];
