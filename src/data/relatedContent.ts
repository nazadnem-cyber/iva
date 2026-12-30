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
  'expert-site': [
    {
      slug: 'checklist-pered-zapuskom-sajta',
      label: 'Чек-лист перед запуском сайта: 12 пунктов, которые забывают',
    },
  ],
  seo: [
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
    {
      slug: 'skolko-stoit-kompyuternaya-pomoshch-na-domu',
      label: 'Сколько стоит компьютерная помощь на дому и из чего складывается цена',
    },
  ],
  'home-computer-help': [
    {
      slug: 'remont-ili-zamena-tehniki',
      label: 'Ремонт техники: когда чинить, а когда менять',
    },
    {
      slug: 'skolko-stoit-kompyuternaya-pomoshch-na-domu',
      label: 'Сколько стоит компьютерная помощь на дому и из чего складывается цена',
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
  'skolko-stoit-kompyuternaya-pomoshch-na-domu': [
    { slug: 'home-computer-help', label: 'Компьютерная помощь на дому' },
    { slug: 'computer-repair', label: 'Ремонт компьютеров и ноутбуков' },
    { slug: 'wifi-network', label: 'Настройка Wi-Fi и домашней сети' },
    { slug: 'data-recovery', label: 'Восстановление данных' },
    { slug: 'software-setup', label: 'Установка и настройка ПО' },
  ],
};

export interface ArticleCtaAction {
  label: string;
  /** Внутренний путь от корня сайта или внешняя ссылка. */
  href?: string;
  tone?: 'primary' | 'tg' | 'wa' | 'secondary';
  icon?: 'arrow-right' | 'telegram' | 'whatsapp' | 'phone';
  /** Для WhatsApp: предзаполненный текст сообщения. */
  whatsappText?: string;
  /** Если true — ссылка на телефон из site.json. */
  phone?: boolean;
  /** Если true — личный Telegram из site.json. */
  telegram?: boolean;
}

export interface ArticleCta {
  eyebrow: string;
  title: string;
  text: string;
  checklist?: {
    title: string;
    items: string[];
  };
  actions: ArticleCtaAction[];
  /** Для B2B-статей: показать форму экспресс-аудита сайта или Авито. */
  expressAudit?: boolean;
}

// Контекстные CTA по слагам статей: услуга + быстрый способ связи.
export const articleCtas: Record<string, ArticleCta> = {
  'smm-dlya-lokalnogo-biznesa': {
    expressAudit: true,
    eyebrow: 'Лид-магнит · чек-лист по SMM',
    title: '7 вопросов, которые стоит задать до запуска соцсетей',
    text: 'Ответьте на них честно — и станет понятно, что чинить в первую очередь: предложение, контент или работу с обращениями. Если хотите, разберём ваши соцсети и подскажем следующий шаг.',
    checklist: {
      title: 'Чек-лист «7 вопросов перед запуском SMM»',
      items: [
        'Есть ли у вас понятная услуга или товар с ценой?',
        'Знаете ли вы, кто ваш клиент и где он проводит время?',
        'Можете ли назвать три причины выбрать именно вас?',
        'Есть ли примеры работ, отзывы или кейсы?',
        'Кто будет отвечать на сообщения и комментарии?',
        'Готовы ли публиковаться регулярно хотя бы два раза в неделю?',
        'По какому действию вы поймёте, что соцсети работают?',
      ],
    },
    actions: [
      {
        label: 'Обсудить SMM в WhatsApp',
        tone: 'wa',
        icon: 'whatsapp',
        whatsappText:
          'Здравствуйте! Хочу чек-лист «7 вопросов перед запуском SMM» и разбор соцсетей для бизнеса.',
      },
      {
        label: 'Написать в Telegram',
        tone: 'tg',
        icon: 'telegram',
        telegram: true,
      },
      {
        label: 'Что входит в SMM',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/smm/',
      },
    ],
  },
  'checklist-pered-zapuskom-sajta': {
    expressAudit: true,
    eyebrow: 'Перед запуском сайта',
    title: 'Проверим сайт по чек-листу до того, как вести на него рекламу',
    text: 'Собираем сайт с формами, скоростью, мобильной версией, SEO-базой и аналитикой — и проверяем всё до запуска. Вилку стоимости называем после 15-минутного брифа.',
    actions: [
      {
        label: 'Обсудить сайт в WhatsApp',
        tone: 'wa',
        icon: 'whatsapp',
        whatsappText: 'Здравствуйте! Нужен сайт: хочу обсудить задачу и сроки.',
      },
      {
        label: 'Написать в Telegram',
        tone: 'tg',
        icon: 'telegram',
        telegram: true,
      },
      {
        label: 'Создание и продвижение сайтов',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/web-development/',
      },
    ],
  },
  'brend-nachinaetsya-ne-s-logotipa': {
    expressAudit: true,
    eyebrow: 'Фирменный стиль',
    title: 'Сначала ответы на пять вопросов — потом логотип',
    text: 'Поможем сформулировать, что вы продаёте, кому и чем отличаетесь, а затем соберём знак, палитру и правила, по которым бренд будут узнавать.',
    actions: [
      {
        label: 'Обсудить бренд в WhatsApp',
        tone: 'wa',
        icon: 'whatsapp',
        whatsappText: 'Здравствуйте! Нужен фирменный стиль и логотип: хочу обсудить задачу.',
      },
      {
        label: 'Написать в Telegram',
        tone: 'tg',
        icon: 'telegram',
        telegram: true,
      },
      {
        label: 'Фирменный стиль и логотип',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/branding/',
      },
    ],
  },
  'avito-ili-reklama': {
    expressAudit: true,
    eyebrow: 'Канал под задачу',
    title: 'Не уверены, что выбрать: Авито или рекламу?',
    text: 'Разберём вашу задачу и честно скажем, какой канал быстрее даст первые заявки. Если нужны оба — покажем, как связать их в одну воронку и считать стоимость обращения.',
    actions: [
      {
        label: 'Обсудить канал в WhatsApp',
        tone: 'wa',
        icon: 'whatsapp',
        whatsappText: 'Здравствуйте! Не могу выбрать между Авито и рекламой — помогите разобраться.',
      },
      {
        label: 'Написать в Telegram',
        tone: 'tg',
        icon: 'telegram',
        telegram: true,
      },
      {
        label: 'Реклама и продвижение',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/ads/',
      },
      {
        label: 'Продвижение на Авито',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/avito/',
      },
    ],
  },
  'remont-ili-zamena-tehniki': {
    eyebrow: 'Ремонт техники',
    title: 'Починить или заменить — решим после диагностики',
    text: 'Посмотрим устройство, назовём причину и честно скажем, окупится ли ремонт. Если нет — предложим альтернативу без навязывания.',
    actions: [
      {
        label: 'Написать в Telegram',
        tone: 'tg',
        icon: 'telegram',
        telegram: true,
      },
      {
        label: 'Позвонить',
        tone: 'secondary',
        icon: 'phone',
        phone: true,
      },
      {
        label: 'Ремонт компьютеров и ноутбуков',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/computer-repair/',
      },
    ],
  },
  'skolko-stoit-kompyuternaya-pomoshch-na-domu': {
    eyebrow: 'Компьютерная помощь на дому',
    title: 'Назовём точную цену до начала ремонта',
    text: 'Опишите, что происходит с техникой и в каком вы районе, — согласуем время выезда и скажем, сколько будет стоить работа. По Екатеринбургу выезд возможен в день обращения.',
    actions: [
      {
        label: 'Написать в Telegram',
        tone: 'tg',
        icon: 'telegram',
        telegram: true,
      },
      {
        label: 'Позвонить',
        tone: 'secondary',
        icon: 'phone',
        phone: true,
      },
      {
        label: 'Компьютерная помощь на дому',
        tone: 'secondary',
        icon: 'arrow-right',
        href: '/services/home-computer-help/',
      },
    ],
  },
};
