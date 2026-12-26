export interface RelatedArticle {
  slug: string;
  label: string;
}

export interface RelatedServiceLink {
  slug: string;
  label: string;
}

// Слаги статей соответствуют файлам в src/content/news/.
export const articlesByService: Record<string, RelatedArticle[]> = {
  smm: [
    {
      slug: 'smm-dlya-lokalnogo-biznesa',
      label: 'SMM для локального бизнеса: что работает, а что сжигает время',
    },
  ],
  'web-development': [
    {
      slug: 'checklist-pered-zapuskom-sajta',
      label: 'Чек-лист перед запуском сайта: 12 пунктов, которые забывают',
    },
  ],
  branding: [
    {
      slug: 'brend-nachinaetsya-ne-s-logotipa',
      label: 'Бренд начинается не с логотипа',
    },
  ],
  ads: [
    {
      slug: 'avito-ili-reklama',
      label: 'Авито или реклама: что быстрее даст заявки',
    },
  ],
  avito: [
    {
      slug: 'avito-ili-reklama',
      label: 'Авито или реклама: что быстрее даст заявки',
    },
  ],
  'computer-repair': [
    {
      slug: 'remont-ili-zamena-tehniki',
      label: 'Ремонт техники: когда чинить, а когда менять',
    },
  ],
};

export const servicesByArticle: Record<string, RelatedServiceLink[]> = {
  'smm-dlya-lokalnogo-biznesa': [{ slug: 'smm', label: 'Контент и SMM' }],
  'checklist-pered-zapuskom-sajta': [
    { slug: 'web-development', label: 'Создание и продвижение сайтов' },
  ],
  'brend-nachinaetsya-ne-s-logotipa': [{ slug: 'branding', label: 'Фирменный стиль и логотип' }],
  'avito-ili-reklama': [
    { slug: 'ads', label: 'Реклама и продвижение' },
    { slug: 'avito', label: 'Продвижение на Авито' },
  ],
  'remont-ili-zamena-tehniki': [
    { slug: 'computer-repair', label: 'Ремонт компьютеров и ноутбуков' },
  ],
};
