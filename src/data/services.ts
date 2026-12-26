export type DirectionId = 'it' | 'marketing' | 'design';
export type AudienceId = 'business' | 'private';
export type ServiceUnit = 'разово' | 'мес' | 'изделие';

export interface Audience {
  id: AudienceId;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  href: string;
}

export interface Direction {
  id: DirectionId;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  promise: string;
  color: string;
  soft: string;
  icon: string;
}

export interface Service {
  slug: string;
  direction: DirectionId;
  segment: AudienceId;
  segments: AudienceId[];
  category: string;
  title: string;
  titleBySegment?: Partial<Record<AudienceId, string>>;
  short: string;
  description: string;
  includes: string[];
  icon: string;
  priceFrom: string;
  priceValue: number;
  unit: ServiceUnit;
  extras: string[];
  geography: string;
  term: string;
  launch: string;
  visit?: boolean;
  guaranteeNote?: string;
  comparison?: 'marketing' | 'web';
  complex?: boolean;
  forWhom: string;
}

export const audiences: Audience[] = [
  {
    id: 'business',
    label: 'Бизнесу',
    shortLabel: 'Бизнес',
    title: 'Для бизнеса: техника, трафик и бренд',
    description:
      'Поддержка техники, сайты, реклама, соцсети и фирменный стиль для магазинов, кафе, офисов, салонов и локальных брендов. Работаем по договору, с закрывающими документами.',
    href: '/services/',
  },
  {
    id: 'private',
    label: 'Частным клиентам',
    shortLabel: 'Частным клиентам',
    title: 'Для дома и себя: техника, сайт и подарки',
    description:
      'Компьютерная помощь на дому в Екатеринбурге, настройка Wi-Fi, восстановление данных, сайт-визитка, логотип, мерч и кастомизация — без офисной бюрократии.',
    href: '/private/',
  },
];

export const directions: Direction[] = [
  {
    id: 'it',
    label: 'Компьютерная помощь и ИТ',
    shortLabel: 'ИТ',
    title: 'Техника работает — дома и в бизнесе',
    description:
      'Поддерживаем оборудование, чиним то, что сломалось, собираем сайты и настраиваем рабочие процессы. Чтобы касса печатала чек, ноутбук не тормозил, а сотрудники занимались делом, а не настройками.',
    promise: 'От одного сбойного принтера до полного ИТ-контура магазина, офиса или домашней сети.',
    color: 'var(--it)',
    soft: 'var(--it-soft)',
    icon: 'monitor',
  },
  {
    id: 'marketing',
    label: 'Маркетинг и трафик',
    shortLabel: 'Маркетинг',
    title: 'Реклама, контент и поиск приводят своих людей',
    description:
      'Разбираемся, кто ваш клиент и где он ищет товар или услугу. Запускаем рекламу, ведём контент и соцсети, продвигаем в поиске и на Авито — и показываем цифры, а не красивые отчёты.',
    promise: 'Меньше случайных охватов — больше понятных обращений из рекламы, поиска, карт и соцсетей.',
    color: 'var(--marketing)',
    soft: 'var(--marketing-soft)',
    icon: 'megaphone',
  },
  {
    id: 'design',
    label: 'Бренд и дизайн',
    shortLabel: 'Дизайн',
    title: 'Бренд, который узнают с первого взгляда',
    description:
      'Создаём логотип, фирменный стиль, упаковку, мерч и макеты для соцсетей. Не просто красиво — а так, чтобы клиент запомнил, кто вы, и захотел вернуться.',
    promise: 'От знака на вывеске до последней сторис — в одном визуальном языке.',
    color: 'var(--design)',
    soft: 'var(--design-soft)',
    icon: 'palette',
  },
];

const REMOTE = 'Удалённо по России';
const LOCAL = 'Екатеринбург и Свердловская область — выезд, остальная Россия — удалённо';

export const services: Service[] = [
  {
    slug: 'it-support',
    direction: 'it',
    segment: 'business',
    segments: ['business'],
    category: 'ИТ и техника',
    title: 'ИТ-поддержка офиса и магазина',
    short: 'Берём на себя сбои, обновления и вопросы сотрудников.',
    description:
      'Подключаемся удалённо или приезжаем, когда технике нужен человек рядом. Следим, чтобы рабочие места, кассы и сеть оставались в строю, а ваши сотрудники занимались бизнесом, а не настройками.',
    includes: [
      'Удалённая и выездная поддержка по договору',
      'Настройка рабочих мест и доступов',
      'Контроль обновлений и резервных копий',
      'Помощь сотрудникам в рабочее время',
    ],
    icon: 'headset',
    priceFrom: '1 500 ₽/мес за рабочее место',
    priceValue: 1500,
    unit: 'мес',
    extras: [],
    geography: LOCAL,
    term: 'запуск за 3 дня',
    launch: 'Запуск поддержки — за 3 дня. Далее — абонентское обслуживание помесячно',
    visit: true,
    forWhom: 'Офисам, магазинам, кафе и салонам',
  },
  {
    slug: 'software-setup',
    direction: 'it',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'ИТ и техника',
    title: 'Установка и настройка ПО',
    short: 'Ставим программы, которые действительно нужны — дома и в бизнесе.',
    description:
      'Подбираем и устанавливаем софт: от Windows, Office и антивируса до бухгалтерии и программ для магазина. Настраиваем лицензии, права доступа и связку с оборудованием, чтобы всё работало с первого дня.',
    includes: [
      'Windows, Office и антивирус',
      'Подбор ПО под задачи и бюджет',
      'Установка и активация лицензий',
      'Настройка пользователей и прав',
    ],
    icon: 'settings',
    priceFrom: '2 500 ₽',
    priceValue: 2500,
    unit: 'разово',
    extras: ['Лицензии на программы, если их нужно покупать, оплачиваются отдельно.'],
    geography: LOCAL,
    term: '1–2 дня',
    launch: 'Запуск — 1–2 дня',
    forWhom: 'Для дома, учёбы и офиса',
  },
  {
    slug: 'equipment-diagnostics',
    direction: 'it',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'Диагностика техники',
    title: 'Диагностика оборудования',
    short: 'Кассы, сканеры, принтеры, ТСД, ПК и ноутбуки — находим причину.',
    description:
      'Разбираемся, почему касса не печатает чек, сканер не видит товар, а принтер живёт своей жизнью. Проверяем офисную, магазинную и домашнюю технику, находим причину и предлагаем понятный план ремонта или замены.',
    includes: [
      'Кассы и фискальные регистраторы',
      'Сканеры штрихкодов и принтеры этикеток',
      'ПК, ноутбуки и периферия',
      'Домашняя техника и умные устройства',
    ],
    icon: 'scan',
    priceFrom: '1 500 ₽',
    priceValue: 1500,
    unit: 'разово',
    extras: ['Запчасти и расходники оплачиваются отдельно.'],
    geography: LOCAL,
    term: '1–3 дня',
    launch: 'Диагностика — в день обращения, ремонт — 1–3 дня',
    visit: true,
    forWhom: 'Магазинам, офисам и частным клиентам',
  },
  {
    slug: 'web-development',
    direction: 'it',
    segment: 'business',
    segments: ['business'],
    category: 'Сайты',
    title: 'Создание и продвижение сайтов',
    short: 'Сайты, которые объясняют пользу и собирают заявки.',
    description:
      'Делаем сайты, которые понятно объясняют, чем вы полезны, и помогают оставить заявку. Собираем структуру, тексты и дизайн, подключаем аналитику и запускаем продвижение. Сайт остаётся вашим активом, а не красивой картинкой.',
    includes: [
      'Лендинги и многостраничные сайты',
      'Структура, тексты и дизайн',
      'Подключение аналитики и форм',
      'SEO-база и техническая оптимизация',
    ],
    icon: 'code',
    priceFrom: '60 000 ₽',
    priceValue: 60000,
    unit: 'разово',
    extras: ['Домены и хостинг оплачиваются отдельно.'],
    geography: REMOTE,
    term: '3–6 недель',
    launch: 'Запуск — 3–6 недель',
    comparison: 'web',
    complex: true,
    forWhom: 'Компаниям, экспертам и самозанятым',
  },
  {
    slug: 'it-consulting',
    direction: 'it',
    segment: 'business',
    segments: ['business'],
    category: 'ИТ и техника',
    title: 'ИТ-консалтинг',
    short: 'Помогаем выбрать решения без лишних затрат.',
    description:
      'Смотрим на задачи бизнеса, а не на список модных сервисов. Помогаем выбрать оборудование, программы и подрядчиков, объясняем простым языком, что действительно нужно сейчас, а что может подождать.',
    includes: [
      'Аудит текущей инфраструктуры',
      'План развития на 3–12 месяцев',
      'Сравнение решений и подрядчиков',
      'Разбор рисков и точек роста',
    ],
    icon: 'compass',
    priceFrom: '10 000 ₽',
    priceValue: 10000,
    unit: 'разово',
    extras: [],
    geography: LOCAL,
    term: '3–5 дней',
    launch: 'Запуск — 3–5 дней',
    forWhom: 'Собственникам и руководителям',
  },
  {
    slug: 'hardware-selection',
    direction: 'it',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'ИТ и техника',
    title: 'Подбор техники и ПО',
    short: 'Комплектуем рабочее место под конкретную задачу.',
    description:
      'Собираем комплект техники для кассовой зоны, офиса, склада, учёбы или домашнего рабочего места. Сравниваем характеристики и стоимость владения, а не только ценник. Помогаем купить без переплаты и с запасом на будущее.',
    includes: [
      'Компьютеры, ноутбуки и моноблоки',
      'Кассовое и торговое оборудование',
      'Сетевое оборудование и ИБП',
      'Программное обеспечение и лицензии',
    ],
    icon: 'cpu',
    priceFrom: '3 000 ₽',
    priceValue: 3000,
    unit: 'разово',
    extras: ['Покупка техники и лицензий оплачивается отдельно.'],
    geography: LOCAL,
    term: '2–4 дня',
    launch: 'Подбор — 2–4 дня, дальше зависит от поставки',
    forWhom: 'Для дома, учёбы и бизнеса',
  },
  {
    slug: 'computer-repair',
    direction: 'it',
    segment: 'private',
    segments: ['private'],
    category: 'Ремонт техники',
    title: 'Ремонт компьютеров и ноутбуков',
    short: 'Возвращаем к жизни технику, которая тормозит или не включается.',
    description:
      'Чистим, диагностируем и ремонтируем компьютеры и ноутбуки — с выездом по Екатеринбургу или в мастерской. Меняем комплектующие, восстанавливаем данные и настраиваем систему после ремонта. Если ремонт нецелесообразен, честно скажем об этом и предложим альтернативу.',
    includes: [
      'Диагностика и чистка от пыли',
      'Замена SSD, памяти и аккумуляторов',
      'Восстановление данных',
      'Переустановка и настройка системы',
    ],
    icon: 'wrench',
    priceFrom: '700 ₽',
    priceValue: 700,
    unit: 'разово',
    extras: ['Запчасти и комплектующие оплачиваются отдельно.'],
    geography: LOCAL,
    term: '1–3 дня',
    launch: 'Диагностика — в день обращения, ремонт — 1–3 дня',
    visit: true,
    forWhom: 'Для дома и небольших офисов',
  },
  {
    slug: 'home-computer-help',
    direction: 'it',
    segment: 'private',
    segments: ['private'],
    category: 'Помощь на дому',
    title: 'Компьютерная помощь на дому',
    short: 'Приедем, починим и настроим — без поездок в сервис.',
    description:
      'Выезжаем по Екатеринбургу и области: ускоряем компьютер, ставим Windows и программы, настраиваем Wi-Fi, принтер, почту и мессенджеры. Объясняем, что произошло, и оставляем технику в рабочем состоянии — без «оставьте, посмотрим».',
    includes: [
      'Выезд в день обращения по Екатеринбургу',
      'Диагностика и устранение причины',
      'Установка системы, драйверов и программ',
      'Настройка интернета, Wi-Fi и периферии',
    ],
    icon: 'home',
    priceFrom: '1 000 ₽',
    priceValue: 1000,
    unit: 'разово',
    extras: ['Запчасти и лицензии, если они нужны, оплачиваются отдельно.'],
    geography: LOCAL,
    term: 'в день обращения',
    launch: 'Выезд — в течение 2 часов после согласования',
    visit: true,
    forWhom: 'Частным клиентам и небольшим офисам',
  },
  {
    slug: 'wifi-network',
    direction: 'it',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'ИТ и техника',
    title: 'Настройка Wi-Fi и сети',
    titleBySegment: {
      business: 'Настройка Wi-Fi и локальной сети в офисе/магазине',
      private: 'Настройка Wi-Fi и домашней сети',
    },
    short: 'Стабильный интернет в каждой комнате и офисе.',
    description:
      'Разбираемся, почему Wi-Fi обрывается, не добивает до дальней комнаты или тормозит на нескольких устройствах. Подбираем роутер или mesh-систему, настраиваем сеть, гостевой доступ и защиту, подключаем ТВ, принтеры и умные устройства.',
    includes: [
      'Диагностика покрытия и помех',
      'Настройка роутера и mesh-системы',
      'Гостевая сеть и пароли',
      'Подключение ТВ, принтеров и умных устройств',
    ],
    icon: 'globe',
    priceFrom: '1 200 ₽',
    priceValue: 1200,
    unit: 'разово',
    extras: ['Если нужны роутер, mesh-система или кабели, они оплачиваются отдельно.'],
    geography: LOCAL,
    term: '1 день',
    launch: 'Настройка — 1 день',
    visit: true,
    forWhom: 'Для квартир, домов, небольших офисов и магазинов',
  },
  {
    slug: 'data-recovery',
    direction: 'it',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'ИТ и техника',
    title: 'Восстановление данных',
    short: 'Вернём фото, документы и рабочие файлы.',
    description:
      'Помогаем, когда файлы удалили, диск не открывается или система не загружается. Сначала оцениваем шансы и стоимость, потом работаем — без «оставьте, посмотрим». Если восстановление невозможно, честно скажем и предложим план Б.',
    includes: [
      'Диагностика носителя',
      'Восстановление файлов с HDD, SSD и флешек',
      'Работа с повреждёнными разделами',
      'Резервная копия после восстановления',
    ],
    icon: 'refresh',
    priceFrom: '1 500 ₽',
    priceValue: 1500,
    unit: 'разово',
    extras: ['Новый носитель для резервной копии оплачивается отдельно.'],
    geography: LOCAL,
    term: '1–3 дня',
    launch: 'Диагностика — 1 день, восстановление — 1–3 дня',
    forWhom: 'Для дома и офиса',
  },
  {
    slug: 'expert-site',
    direction: 'it',
    segment: 'private',
    segments: ['private'],
    category: 'Сайты',
    title: 'Сайт для эксперта и самозанятого',
    short: 'Визитка, которая вызывает доверие и приносит записи.',
    description:
      'Собираем небольшой сайт для мастера, репетитора, психолога, фотографа или консультанта: понятное предложение, услуги и цены, отзывы и удобная запись. Без лишних страниц, сложной админки и месяцев согласований.',
    includes: [
      'Структура и текст под вашу услугу',
      'Дизайн и адаптивная вёрстка',
      'Форма записи и мессенджеры',
      'Базовая SEO-настройка и аналитика',
    ],
    icon: 'user',
    priceFrom: '20 000 ₽',
    priceValue: 20000,
    unit: 'разово',
    extras: ['Домены и хостинг оплачиваются отдельно.'],
    geography: REMOTE,
    term: '1–2 недели',
    launch: 'Запуск — 1–2 недели',
    comparison: 'web',
    forWhom: 'Экспертам, мастерам и самозанятым',
  },
  {
    slug: 'ads',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Реклама и продвижение',
    title: 'Реклама и продвижение',
    short: 'Запускаем рекламу и ведём её до заявок, а не до охватов.',
    description:
      'Соединяем рекламу, сайт и соцсети в одну воронку: Яндекс Директ, ретаргетинг, реклама в соцсетях и на Авито. Настраиваем цели и аналитику, еженедельно смотрим стоимость заявки и отключаем то, что не работает.',
    includes: [
      'Яндекс Директ, ретаргетинг и другие каналы',
      'Семантика, объявления и посадочные',
      'Связка каналов в одну воронку',
      'Цели, аналитика и стоимость заявки',
      'Еженедельный контроль бюджета',
    ],
    icon: 'target',
    priceFrom: '15 000 ₽/мес',
    priceValue: 15000,
    unit: 'мес',
    extras: ['Рекламный бюджет оплачивается отдельно.', 'Сайт, контент и съёмки оплачиваются по отдельной смете.'],
    geography: REMOTE,
    term: '1–2 недели на запуск',
    launch: 'Запуск — 1–2 недели, первые данные — через месяц',
    comparison: 'marketing',
    guaranteeNote: 'Гарантия 30 дней — на настройки и работы. Результат — горизонт 1–3 месяца',
    forWhom: 'Компаниям, локальным услугам и интернет-магазинам',
  },
  {
    slug: 'smm',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Контент и соцсети',
    title: 'Контент и SMM',
    short: 'Контент выходит регулярно, а соцсети работают на заявки.',
    description:
      'Берём на себя контент и соцсети целиком: стратегию, оформление профиля, контент-план, тексты, визуалы, посты, сторис и короткие видео. Публикуем по графику, отвечаем на комментарии и раз в месяц показываем, что сработало.',
    includes: [
      'Стратегия, рубрикатор и контент-план',
      'Оформление профиля и шаблоны',
      'Тексты, визуалы, посты, сторис и видео',
      'Публикация по графику и ответы на комментарии',
      'Отчёт по отклику и корректировка плана',
    ],
    icon: 'message',
    priceFrom: '15 000 ₽/мес',
    priceValue: 15000,
    unit: 'мес',
    extras: ['Платное продвижение, реклама у блогеров, а также фото- и видеосъёмки (если они нужны) оплачиваются отдельно.'],
    geography: REMOTE,
    term: '1 месяц',
    launch: 'Старт — в течение 3–5 дней после брифа',
    comparison: 'marketing',
    guaranteeNote: 'Гарантия 30 дней — на выполненные работы. Результат — горизонт 3–6 месяцев',
    forWhom: 'Бизнесу, экспертам и мастерам',
  },
  {
    slug: 'seo',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Поиск и площадки',
    title: 'SEO-продвижение',
    short: 'Приводим людей из поиска, которые уже ищут ваш товар.',
    description:
      'Собираем семантику, приводим в порядок структуру и тексты, убираем технические ошибки. Результат — не отчёт на 40 страниц, а рост понятных обращений. Работаем на перспективу и честно говорим, когда SEO не самый быстрый путь.',
    includes: [
      'Семантическое ядро',
      'Технический аудит сайта',
      'Оптимизация страниц и текстов',
      'Локальное SEO и карты',
    ],
    icon: 'search',
    priceFrom: '20 000 ₽/мес',
    priceValue: 20000,
    unit: 'мес',
    extras: [],
    geography: REMOTE,
    term: '3–6 месяцев',
    launch: 'Первые изменения — через 3–6 месяцев',
    guaranteeNote: 'Гарантия 30 дней — на выполненные работы. Результат — горизонт 3–6 месяцев',
    forWhom: 'Компаниям с сайтом',
  },
  {
    slug: 'avito',
    direction: 'marketing',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'Поиск и площадки',
    title: 'Продвижение на Авито',
    short: 'Наводим порядок в профиле, чтобы вас находили и выбирали.',
    description:
      'Прорабатываем заголовки, фото, цены и стратегию размещения. Для локального бизнеса и частных продавцов Авито часто даёт заявки быстрее, чем реклама. Помогаем выстроить витрину так, чтобы она вызывала доверие и отличалась от конкурентов.',
    includes: [
      'Оформление профиля и витрины',
      'Тексты и структура объявлений',
      'Стратегия размещения и продвижения',
      'Работа с отзывами и вопросами',
    ],
    icon: 'tag',
    priceFrom: '5 000 ₽/мес',
    priceValue: 5000,
    unit: 'мес',
    extras: ['Платное продвижение на Авито оплачивается отдельно.'],
    geography: REMOTE,
    term: '1–2 недели',
    launch: 'Старт — 1–2 недели',
    forWhom: 'Бизнесу, мастерам и частным продавцам',
  },
  {
    slug: 'branding',
    direction: 'design',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'Бренд и дизайн',
    title: 'Фирменный стиль и логотип',
    short: 'Визуальный язык, по которому бренд узнают без подписи.',
    description:
      'Создаём знак, палитру, шрифты и правила использования. Не просто красивый логотип, а систему, по которой можно собрать сайт, упаковку и соцсети. Подходит и компании, и самозанятому эксперту, который хочет выглядеть профессионально.',
    includes: [
      'Логотип и знак',
      'Палитра и типографика',
      'Гайд по использованию',
      'Файлы для печати и веба',
    ],
    icon: 'palette',
    priceFrom: '20 000 ₽',
    priceValue: 20000,
    unit: 'разово',
    extras: [],
    geography: REMOTE,
    term: '2–4 недели',
    launch: 'Запуск — 2–4 недели',
    forWhom: 'Компаниям, экспертам и самозанятым',
  },
  {
    slug: 'brand-media',
    direction: 'design',
    segment: 'business',
    segments: ['business'],
    category: 'Полиграфия',
    title: 'Брендирование носителей',
    short: 'Вывески, упаковка, меню и визитки в одном стиле.',
    description:
      'Переносим фирменный стиль на то, что клиент видит каждый день: вывески, упаковку, визитки, меню, форму сотрудников. Следим за макетом, цветом и материалами, чтобы в жизни всё выглядело так же хорошо, как на экране.',
    includes: [
      'Вывески и навигация',
      'Упаковка и этикетки',
      'Визитки, меню, листовки',
      'Подготовка файлов к печати',
    ],
    icon: 'layers',
    priceFrom: '10 000 ₽',
    priceValue: 10000,
    unit: 'разово',
    extras: ['Печать и производство оплачиваются отдельно.'],
    geography: REMOTE,
    term: '1–2 недели',
    launch: 'Макеты — 1–2 недели, печать зависит от типографии',
    forWhom: 'Магазинам, кафе и офисам',
  },
  {
    slug: 'merch',
    direction: 'design',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'Полиграфия',
    title: 'Разработка и создание мерча',
    short: 'Мерч, который хочется носить, а не выбрасывать.',
    description:
      'Придумываем идею, подбираем носители, наносим логотип и следим за качеством партии. Это может быть подарок клиентам, форма команды, тираж для события или личный подарок. Сначала делаем образец, потом запускаем производство.',
    includes: [
      'Идея и дизайн мерча',
      'Подбор носителей и материалов',
      'Тестовый образец',
      'Производство и контроль качества',
    ],
    icon: 'shopping-bag',
    priceFrom: '8 000 ₽ + тираж',
    priceValue: 8000,
    unit: 'разово',
    extras: ['Производство тиража оплачивается отдельно.'],
    geography: REMOTE,
    term: '2–3 недели',
    launch: 'Запуск — 2–3 недели',
    forWhom: 'Компаниям, событиям и частным заказам',
  },
  {
    slug: 'custom-apparel',
    direction: 'design',
    segment: 'private',
    segments: ['private'],
    category: 'Кастомизация',
    title: 'Кастомизация обуви и одежды',
    short: 'Роспись и кастомизация вещей под ваш бренд или идею.',
    description:
      'Расписываем и кастомизируем обувь, куртки и футболки. Работаем с красками, нашивками и печатью, подбираем решение под материал. Каждая пара или вещь может быть единственной в своём роде — без массового одинакового принта.',
    includes: [
      'Роспись и графика',
      'Печать и нашивки',
      'Индивидуальный дизайн',
      'Подготовка к носке и уходу',
    ],
    icon: 'shirt',
    priceFrom: '3 000 ₽/изделие',
    priceValue: 3000,
    unit: 'изделие',
    extras: ['Стоимость изделия, если его нужно купить, оплачивается отдельно.'],
    geography: LOCAL,
    term: '1–2 недели',
    launch: 'Запуск — 1–2 недели',
    forWhom: 'Частным клиентам и брендам',
  },
  {
    slug: 'social-design',
    direction: 'design',
    segment: 'business',
    segments: ['business', 'private'],
    category: 'Бренд и дизайн',
    title: 'Дизайн для соцсетей и рекламы',
    short: 'Шаблоны и креативы, которые узнают в ленте.',
    description:
      'Делаем обложки, сторис, баннеры и рекламные макеты в едином стиле. Учитываем форматы площадок, чтобы ничего не обрезалось и не терялось. Собираем шаблоны, которыми удобно пользоваться каждый день.',
    includes: [
      'Шаблоны постов и сторис',
      'Обложки и аватары',
      'Рекламные баннеры',
      'Адаптация под форматы площадок',
    ],
    icon: 'image',
    priceFrom: '5 000 ₽/комплект',
    priceValue: 5000,
    unit: 'разово',
    extras: [],
    geography: REMOTE,
    term: '3–5 дней',
    launch: 'Запуск — 3–5 дней',
    forWhom: 'Бизнесу, экспертам и блогерам',
  },
];

export const directionById = Object.fromEntries(
  directions.map((direction) => [direction.id, direction]),
) as Record<DirectionId, Direction>;

export const audienceById = Object.fromEntries(
  audiences.map((audience) => [audience.id, audience]),
) as Record<AudienceId, Audience>;

export function servicesByDirection(id: DirectionId): Service[] {
  return services.filter((service) => service.direction === id);
}

export function servicesByDirectionForAudience(id: DirectionId, audience: AudienceId): Service[] {
  return services.filter(
    (service) => service.direction === id && service.segments.includes(audience),
  );
}

export function servicesForAudience(id: AudienceId): Service[] {
  return services.filter((service) => service.segments.includes(id));
}

export type AudienceFilter = AudienceId | 'all';

export function serviceTitle(service: Service, audience: AudienceFilter = 'all'): string {
  if (!service.titleBySegment) return service.title;
  if (audience === 'private') return service.titleBySegment.private ?? service.title;
  return service.titleBySegment.business ?? service.title;
}

export function servicesForForm(audience: AudienceFilter = 'all'): Service[] {
  if (audience === 'all') return services;
  return services.filter((service) => service.segments.includes(audience));
}

export function serviceFormGroups(
  audience: AudienceFilter = 'all',
): Array<{ label: string; items: Service[] }> {
  const source = servicesForForm(audience);
  const groups = new Map<string, Service[]>();
  for (const service of source) {
    const bucket = groups.get(service.category) ?? [];
    bucket.push(service);
    groups.set(service.category, bucket);
  }
  return Array.from(groups, ([label, items]) => ({ label, items }));
}

export const BUSINESS_DETAIL_SLUGS = new Set(['seo', 'ads', 'smm']);

export function audienceLabel(service: Service): string {
  if (service.segments.length > 1) return 'Бизнесу и частным клиентам';
  return service.segments[0] === 'private' ? 'Частным клиентам' : 'Бизнесу';
}

export function serviceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

export const PRICE_FOOTNOTE = 'Порог входа. Точную смету называем после 15-минутного брифа';

export function serviceUnitLabel(service: Service): string {
  return service.unit === 'мес' ? 'в месяц' : service.unit === 'изделие' ? 'за изделие' : 'разово';
}

export function pluralServices(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'услуг';
  if (mod10 === 1) return 'услуга';
  if (mod10 >= 2 && mod10 <= 4) return 'услуги';
  return 'услуг';
}

export function serviceCountLabel(count: number, options: { padded?: boolean } = {}): string {
  const value = options.padded ? String(count).padStart(2, '0') : String(count);
  return `${value} ${pluralServices(count)}`;
}
