import { useCallback, useEffect, useState } from 'react';
import type { RecipeSummary } from '../types/recipe';

const KEY = 'savora:favorites:v2'; // v2 -- ids are strings now

/** What a card needs, so saved recipes show without loading the catalogue. */
type StoredFavorite = RecipeSummary;

function read(): StoredFavorite[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(list) ? (list as StoredFavorite[]).filter((r) => r && typeof r.id === 'string' && typeof r.title === 'string') : [];
  } catch {
    return [];
  }
}

function write(items: StoredFavorite[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent('savora:favorites-changed'));
}

/** Drops the recipe text: only the card is stored. */
function pick({ id, source, title, titleAr, image, readyInMinutes, servings, category, categoryAr, area, areaAr, nutrition, hasVideo, href }: RecipeSummary): StoredFavorite {
  return { id, source, title, titleAr, image, readyInMinutes, servings, category, categoryAr, area, areaAr, nutrition, hasVideo, href };
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<StoredFavorite[]>(() => read());

  useEffect(() => {
    const onChange = () => setFavorites(read());
    window.addEventListener('savora:favorites-changed', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener('savora:favorites-changed', onChange);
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
