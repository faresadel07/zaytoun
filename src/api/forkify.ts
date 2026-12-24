import type { Recipe } from '../types/recipe';

interface ForkifyRecipe {
  id: string; title: string; publisher: string; source_url?: string; image_url: string; servings?: number; cooking_time?: number;
  ingredients?: { quantity: number | null; unit: string; description: string }[];
}

/** Recipes people saved while the site still listed Forkify. */
export async function fkLookup(id: string): Promise<Recipe | null> {
  const res = await fetch(`https://forkify-api.jonas.io/api/v2/recipes/${encodeURIComponent(id.slice(3))}`);
  if (!res.ok) return null;
  const r = ((await res.json()) as { data?: { recipe?: ForkifyRecipe } }).data?.recipe;
  if (!r) return null;
  return {
    id, source: 'forkify', title: r.title, image: r.image_url, publisher: r.publisher, readyInMinutes: r.cooking_time, servings: r.servings,
    ingredients: (r.ingredients ?? []).map((i) => {
      const measure = [i.quantity, i.unit].filter(Boolean).join(' ');
      return { name: i.description, measure: measure || undefined, original: `${measure} ${i.description}`.trim() };
    }),
    sourceUrl: /^https?:\/\//.test(r.source_url ?? '') ? r.source_url : undefined, sourceName: r.publisher,
  };
}
