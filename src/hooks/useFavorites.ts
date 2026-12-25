import { useCallback, useEffect, useState } from 'react';
import type { RecipeSummary } from '../types/recipe';

export const FAVORITES_KEY = 'savora:favorites:v2'; // v2 -- ids are strings now
const KEY = FAVORITES_KEY;
export const FAVORITES_EVENT = 'savora:favorites-changed';

/** What a card needs, so saved recipes show without loading the catalogue. */
export type StoredFavorite = RecipeSummary & {
  /** When it was saved, for the order on every device. Older entries count up from the oldest. */
  at: number;
};

export function parseFavorites(raw: string | null): StoredFavorite[] {
  try {
    const list: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(list)) return [];
    return (list as StoredFavorite[]).filter((r) => r && typeof r.id === 'string' && typeof r.title === 'string')
      .map((r, i, all) => (typeof r.at === 'number' ? r : { ...r, at: all.length - i }));
  } catch {
    return [];
  }
}

const read = () => parseFavorites(localStorage.getItem(KEY));

function write(items: StoredFavorite[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(FAVORITES_EVENT));
}

/** Drops the recipe text: only the card is stored. */
function pick({ id, source, title, titleAr, image, readyInMinutes, servings, category, categoryAr, area, areaAr, nutrition, hasVideo, href }: RecipeSummary): StoredFavorite {
  return { id, source, title, titleAr, image, readyInMinutes, servings, category, categoryAr, area, areaAr, nutrition, hasVideo, href, at: Date.now() };
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<StoredFavorite[]>(() => read());

  useEffect(() => {
    const onChange = () => setFavorites(read());
    window.addEventListener(FAVORITES_EVENT, onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener(FAVORITES_EVENT, onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.some((r) => r.id === id),
    [favorites],
  );

  const toggleFavorite = useCallback((recipe: RecipeSummary) => {
    const current = read();
    const exists = current.some((r) => r.id === recipe.id);
    const next = exists
      ? current.filter((r) => r.id !== recipe.id)
      : [pick(recipe), ...current];
    write(next);
  }, []);

  const clear = useCallback(() => write([]), []);

  return { favorites, isFavorite, toggleFavorite, clear };
}
