import { serviceBySlug, serviceTitle, type AudienceId } from './services';

export interface QuizOption {
  value: string;
  label: string;
}

export interface QuizQuestion {
  id: 'need' | 'segment' | 'has' | 'when';
  title: string;
  options: QuizOption[];
}

// Квиз B2B «Расчёт за 3 минуты»: ровно 4 вопроса, порядок и формулировки из ТЗ.
export const quizQuestions: QuizQuestion[] = [
  {
    id: 'need',
    title: 'Что нужно?',
    options: [
      { value: 'site', label: 'Сайт' },
      { value: 'ads', label: 'Реклама и трафик' },
      { value: 'design', label: 'Дизайн и бренд' },
      { value: 'avito', label: 'Авито' },
    ],
  },
  {
    id: 'segment',
    title: 'Для кого?',
    options: [
      { value: 'expert', label: 'Эксперт или самозанятый' },
      { value: 'local', label: 'Локальный бизнес' },
      { value: 'company', label: 'Компания' },
    ],
  },
  {
    id: 'has',
    title: 'Что уже есть?',
    options: [
      { value: 'nothing', label: 'Ничего' },
      { value: 'site', label: 'Сайт' },
      { value: 'social', label: 'Соцсети или Авито' },
    ],
  },
  {
    id: 'when',
    title: 'Когда нужно?',
    options: [
      { value: 'urgent', label: 'Срочно' },
      { value: 'month', label: 'В течение месяца' },
      { value: 'looking', label: 'Присматриваюсь' },
    ],
  },
];

type QuizNeed = 'site' | 'ads' | 'design' | 'avito';
type QuizSegment = 'expert' | 'local' | 'company';

interface QuizMatch {
  slug: string;
  audience: AudienceId;
}

// Связка «услуга + сегмент»: цена «от» берётся только из каталога services.ts.
const quizMatches: Record<QuizNeed, Partial<Record<QuizSegment, QuizMatch>>> = {
  site: {
    expert: { slug: 'expert-site', audience: 'private' },
    local: { slug: 'web-development', audience: 'business' },
    company: { slug: 'web-development', audience: 'business' },
  },
  ads: {
    expert: { slug: 'ads', audience: 'business' },
    local: { slug: 'ads', audience: 'business' },
    company: { slug: 'ads', audience: 'business' },
  },
  design: {
    expert: { slug: 'branding', audience: 'business' },
    local: { slug: 'branding', audience: 'business' },
    company: { slug: 'branding', audience: 'business' },
  },
  avito: {
    expert: { slug: 'avito', audience: 'business' },
    local: { slug: 'avito', audience: 'business' },
    company: { slug: 'avito', audience: 'business' },
  },
};

export interface QuizResult {
  slug: string;
  audience: AudienceId;
  title: string;
  priceFrom: string;
  url: string;
}

export function quizResult(need: string, segment: string): QuizResult | null {
  const match = quizMatches[need as QuizNeed]?.[segment as QuizSegment];
  if (!match) return null;

  const service = serviceBySlug(match.slug);
  if (!service || !service.segments.includes(match.audience)) return null;

  return {
    slug: service.slug,
    audience: match.audience,
    title: serviceTitle(service, match.audience),
    priceFrom: service.priceFrom,
    url: `/services/${service.slug}/`,
  };
}

// Все комбинации «что нужно × для кого» для клиентского скрипта квиза.
export function quizResultsMap(): Record<string, QuizResult> {
  const needQuestion = quizQuestions[0];
  const segmentQuestion = quizQuestions[1];
  const entries: Record<string, QuizResult> = {};

  for (const need of needQuestion.options) {
    for (const segment of segmentQuestion.options) {
      const result = quizResult(need.value, segment.value);
      if (result) entries[`${need.value}:${segment.value}`] = result;
    }
  }

  return entries;
}
