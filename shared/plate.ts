/** What a photo or a description of a meal comes back as, agreed between the page and the server. */
export type Per100 = [kcal: number, protein: number, carbs: number, fat: number];
export interface PlateFood {
  en: string;
  ar: string;
  /** What the photo seems to show. The person can correct it. */
  grams: number;
  per100: Per100;
  /** Where the values come from: a food table, the label on the pack, or the model's own estimate when no table has the food. */
  from: 'table' | 'label' | 'estimate';
}
export interface Plate { foods: PlateFood[] }
/** full: the free photos of today are used up. too_many: this visitor should wait a little. */
export type PlateError = 'bad_photo' | 'bad_words' | 'too_many' | 'full' | 'unavailable';

/** The page makes the photo smaller than this before sending it. */
export const MAX_PHOTO = 900_000;
export const MAX_FOODS = 14;
/** Letters in what someone writes about a meal, with a photo or instead of one. */
export const MAX_WORDS = 240;
/** Words that go with a photo travel in this header, percent-encoded. */
export const NOTE = 'x-note';
