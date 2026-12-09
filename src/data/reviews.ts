/**
 * Опубликованные отзывы сайта.
 *
 * Добавляйте сюда только настоящие отзывы, полученные от клиентов, — с их
 * согласием на публикацию имени и текста. Никаких выдуманных историй и
 * рейтингов: страница сама покажет честное пустое состояние, пока список пуст.
 *
 * Формат даты — ISO (`2026-12-09`). `rating` — целое число от 1 до 5.
 */
export interface Review {
  id: string;
  name: string;
  date: string;
  rating: number;
  text: string;
  /** Услуга, о которой оставили отзыв (необязательно). */
  service?: string;
  /** Откуда пришёл отзыв: сайт или карточка 2ГИС. */
  source?: 'site' | '2gis';
}

export const reviews: Review[] = [];

/**
 * Карточка компании в 2ГИС.
 *
 * `cardUrl` — подтверждённая короткая ссылка на карточку организации.
 * Рейтинг и число отзывов снимаются с карточки вручную: 2ГИС не отдаёт их
 * на сайте в реальном времени, поэтому дата проверки лежит в `updatedAt`.
 * `latestReview` — последний отзыв с карточки для блока «Отзывы на карте»;
 * при обновлении данных замените его на актуальный.
 */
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

/** Средняя оценка опубликованных отзывов или null, если отзывов нет. */
export function averageRating(list: Review[] = reviews): number | null {
  if (list.length === 0) return null;
  const sum = list.reduce((total, review) => total + review.rating, 0);
  return Math.round((sum / list.length) * 10) / 10;
}
