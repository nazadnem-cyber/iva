export interface Review {
  id: string;
  name: string;
  date: string;
  rating: number;
  text: string;
  service?: string;
  source?: 'site' | '2gis';
}

export const reviews: Review[] = [];

export const twoGis = {
  cardUrl: 'https://go.2gis.com/H5SEm',
  searchUrl: 'https://2gis.ru/ekaterinburg/search/razrabotka_i_prodvizhenie_sajjtov/rubricId/175',
  rating: 5 as number | null,
  reviewsCount: 1 as number | null,
  updatedAt: '2026-12-09',
  latestReview: {
    author: 'Александр Мирославович',
    date: '2026-12-06',
    rating: 5,
    text: 'Заказывали разработку логотипа — ребята сделали всё чётко (сразу связались, без лишней воды обсудили), быстро (в тот же день) и по демократичной стоимости. Всё понравилось, рекомендуем!',
  } as {
    author: string;
    date: string;
    rating: number;
    text: string;
  } | null,
};

export function averageRating(list: Review[] = reviews): number | null {
  if (list.length === 0) return null;
  const sum = list.reduce((total, review) => total + review.rating, 0);
  return Math.round((sum / list.length) * 10) / 10;
}
