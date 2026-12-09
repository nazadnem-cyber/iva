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
  /** Основной сегмент, по которому услуга попадает в каталог и группы форм. */
  segment: AudienceId;
  /** Все сегменты, которым услуга доступна. Частные услуги не попадают в B2B-ленту. */
  segments: AudienceId[];
  /** Категория внутри сегмента — по ней группируются списки в формах и брифе. */
  category: string;
  title: string;
  short: string;
  description: string;
  includes: string[];
  icon: string;
  /** Готовая строка «от …» для карточек и карточек услуг. */
  priceFrom: string;
  /** Числовой порог входа для микроразметки и сортировки. */
  priceValue: number;
  /** Единица оплаты: разово, в месяц или за изделие. */
  unit: ServiceUnit;
  /** Допрасходы, которые оплачиваются отдельно. */
  extras: string[];
  /** География оказания услуги. */
  geography: string;
  /** Срок запуска или выполнения. */
  term: string;
  /** Человеческая формулировка срока для карточки. */
  launch: string;
  /** Выездная услуга: показываем бейдж по Екатеринбургу и области. */
  visit?: boolean;
  /** Пометка о гарантии на выполненные работы там, где результат отложен. */
  guaranteeNote?: string;
  /** Маркетинговая или веб-таблица сравнения. */
  comparison?: 'marketing' | 'web';
  /** Marks a service that combines several directions. */
  complex?: boolean;
  /** Короткий человеческий ответ на вопрос «для кого». */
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
    title: 'Контент, соцсети и Авито приводят своих людей',
    description:
      'Разбираемся, кто ваш клиент и где он ищет товар или услугу. Собираем контент, ведём соцсети, настраиваем продвижение и показываем цифры, а не красивые отчёты.',
    promise: 'Меньше случайных охватов — больше понятных обращений из поиска, карт и соцсетей.',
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
    priceFrom: '3 000 ₽',
    priceValue: 3000,
    unit: 'разово',
    extras: ['Лицензии на программы, если их нужно покупать'],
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
    extras: ['Запчасти и расходники'],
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
    priceFrom: '70 000 ₽',
    priceValue: 70000,
    unit: 'разово',
    extras: ['Домены и хостинг'],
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
    priceFrom: '15 000 ₽',
    priceValue: 15000,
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
    priceFrom: '5 000 ₽',
    priceValue: 5000,
    unit: 'разово',
    extras: ['Покупка техники и лицензий'],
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
    extras: ['Запчасти и комплектующие'],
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
    extras: ['Запчасти и лицензии, если нужны'],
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
    title: 'Настройка Wi-Fi и домашней сети',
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
    priceFrom: '1 500 ₽',
    priceValue: 1500,
    unit: 'разово',
    extras: ['Роутер, mesh-система и кабели, если нужны'],
    geography: LOCAL,
    term: '1 день',
    launch: 'Настройка — 1 день',
    visit: true,
    forWhom: 'Для квартир, домов и небольших офисов',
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
    extras: ['Новый носитель для резервной копии'],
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
    priceFrom: '25 000 ₽',
    priceValue: 25000,
    unit: 'разово',
    extras: ['Домены и хостинг'],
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
    category: 'Реклама',
    title: 'Настройка рекламных кампаний',
    short: 'Запускаем рекламу там, где вас уже ищут.',
    description:
      'Настраиваем кампании в Яндекс Директе и других каналах, следим за стоимостью заявки и вовремя отключаем то, что не работает. Показываем цифры без тумана: сколько пришло, сколько стоило, что делаем дальше.',
    includes: [
      'Яндекс Директ и другие каналы',
      'Сбор семантики и объявления',
      'Настройка целей и аналитики',
      'Еженедельный контроль бюджета',
    ],
    icon: 'target',
    priceFrom: '25 000 ₽',
    priceValue: 25000,
    unit: 'разово',
    extras: ['Рекламный бюджет'],
    geography: REMOTE,
    term: '1–2 недели',
    launch: 'Запуск — 1–2 недели',
    comparison: 'marketing',
    forWhom: 'Компаниям и локальным услугам',
  },
  {
    slug: 'content-management',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Контент и SMM',
    title: 'Контент-менеджмент',
    short: 'Контент выходит регулярно и выглядит едино.',
    description:
      'Ведём контент так, чтобы он выглядел целостно и выходил вовремя. Пишем тексты, готовим визуалы, собираем публикации и следим за афишей. Вам не нужно каждый раз искать, что выложить и кто это сделает.',
    includes: [
      'Контент-план на месяц',
      'Тексты и визуалы',
      'Публикация и оформление',
      'Ответы на комментарии и сообщения',
    ],
    icon: 'file-text',
    priceFrom: '12 000 ₽/мес',
    priceValue: 12000,
    unit: 'мес',
    extras: [],
    geography: REMOTE,
    term: '1 месяц',
    launch: 'Старт — в течение 3 дней после брифа',
    comparison: 'marketing',
    forWhom: 'Бизнесу, экспертам и блогерам',
  },
  {
    slug: 'smm',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Контент и SMM',
    title: 'SMM',
    short: 'Соцсети вокруг реальных задач, без постов ради галочки.',
    description:
      'Строим соцсети вокруг понятных задач: показать товар, объяснить услугу, напомнить о себе. Работаем с визуалом, текстами и регулярностью. Смотрим на отклик и корректируем стратегию, а не просто выполняем план публикаций.',
    includes: [
      'Стратегия и рубрикатор',
      'Оформление профиля',
      'Посты, сторис и короткие видео',
      'Отчёты и корректировка',
    ],
    icon: 'message',
    priceFrom: '20 000 ₽/мес',
    priceValue: 20000,
    unit: 'мес',
    extras: ['Платное продвижение и реклама у блогеров'],
    geography: REMOTE,
    term: '1 месяц',
    launch: 'Старт — в течение 3–5 дней после брифа',
    comparison: 'marketing',
    guaranteeNote: 'Гарантия 30 дней — на выполненные работы. Результат — горизонт 3–6 месяцев',
    forWhom: 'Бизнесу, экспертам и мастерам',
  },
  {
    slug: 'promotion',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Продвижение',
    title: 'Продвижение',
    short: 'Соединяем рекламу, соцсети и сайт в одну воронку.',
    description:
      'Настраиваем каналы, тестируем гипотезы и следим, чтобы бюджет приносил обращения, а не только охваты. На каждом этапе видно, что работает и почему. Подбираем инструменты под ваш рынок и сезонность.',
    includes: [
      'Медийная и performance-реклама',
      'Продвижение в соцсетях',
      'Работа с отзывами и репутацией',
      'Аналитика обращений',
    ],
    icon: 'trending-up',
    priceFrom: '25 000 ₽/мес',
    priceValue: 25000,
    unit: 'мес',
    extras: ['Рекламный бюджет'],
    geography: REMOTE,
    term: '1 месяц',
    launch: 'Старт — 1–2 недели, первые данные — через месяц',
    comparison: 'marketing',
    forWhom: 'Компаниям и локальным брендам',
  },
  {
    slug: 'seo',
    direction: 'marketing',
    segment: 'business',
    segments: ['business'],
    category: 'Продвижение',
    title: 'SEO',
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
    priceFrom: '30 000 ₽/мес',
    priceValue: 30000,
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
    category: 'Продвижение',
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
    priceFrom: '7 000 ₽/мес',
    priceValue: 7000,
    unit: 'мес',
    extras: ['Платное продвижение на Авито'],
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
    priceFrom: '25 000 ₽',
    priceValue: 25000,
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
    priceFrom: '15 000 ₽',
    priceValue: 15000,
    unit: 'разово',
    extras: ['Печать и производство'],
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
    priceFrom: '10 000 ₽ + тираж',
    priceValue: 10000,
    unit: 'разово',
    extras: ['Производство тиража'],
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
    priceFrom: '3 500 ₽/изделие',
    priceValue: 3500,
    unit: 'изделие',
    extras: ['Стоимость изделия, если его нужно купить'],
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
    priceFrom: '8 000 ₽/комплект',
    priceValue: 8000,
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

/** Уникальный список услуг для конкретного сегмента — без дублей и «комплексных» пунктов. */
export function servicesForForm(audience: AudienceFilter = 'all'): Service[] {
  if (audience === 'all') return services;
  return services.filter((service) => service.segments.includes(audience));
}

/** Группы для select: категория. Каждая услуга встречается ровно один раз. */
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

/** Услуги, для которых на брифе нужна ссылка на сайт или профиль. */
export const BUSINESS_DETAIL_SLUGS = new Set(['seo', 'ads', 'smm', 'promotion']);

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
