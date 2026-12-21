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
};

export function averageRating(list: Review[] = reviews): number | null {
  if (list.length === 0) return null;
  const sum = list.reduce((total, review) => total + review.rating, 0);
  return Math.round((sum / list.length) * 10) / 10;
}
