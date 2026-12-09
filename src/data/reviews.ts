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
 * `cardUrl` — прямая ссылка на карточку организации. Пока точный адрес
 * карточки не подтверждён, оставляем пустым: блок покажет поиск по городу,
 * а не чужую организацию с похожим названием. Когда карточка будет создана,
 * достаточно вписать её URL — кнопка и подпись изменятся автоматически.
 *
 * `rating` и `reviewsCount` заполняйте только реальными значениями с карточки.
 */
export const twoGis = {
  cardUrl: '',
  searchUrl: 'https://2gis.ru/ekaterinburg/search/IVA',
  rating: null as number | null,
  reviewsCount: null as number | null,
  updatedAt: '',
};

/** Средняя оценка опубликованных отзывов или null, если отзывов нет. */
export function averageRating(list: Review[] = reviews): number | null {
  if (list.length === 0) return null;
  const sum = list.reduce((total, review) => total + review.rating, 0);
  return Math.round((sum / list.length) * 10) / 10;
}
