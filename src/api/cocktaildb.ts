import type { Recipe, RecipeSummary, Ingredient } from '../types/recipe';
import { DRINKS_AR, drinkIngredientsAr } from '../data/drinks-ar';

const arabic = (id: string) => DRINKS_AR[id.replace('cdb-', '')];

/** TheCocktailDB drinks without alcohol, from a small file we ship. */

export interface CocktailCacheEntry {
  id: string; // already prefixed with "cdb-"
  title: string;
  image: string;
  category: string;
  iba: string;
  alcoholic: string;
  glass: string;
  tags: string;
  servings: number;
  minutes: number;
  instructions: string;
  ingredients: Ingredient[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
}

let cachePromise: Promise<CocktailCacheEntry[]> | null = null;
function loadCache(): Promise<CocktailCacheEntry[]> {
  if (!cachePromise) {
    cachePromise = import('../data/cocktaildb-cache.json').then(
      (m) => m.default as CocktailCacheEntry[],
    );
  }
  return cachePromise;
}

function adaptSteps(instr?: string): string[] {
  if (!instr) return [];
  // Cocktail instructions are typically a single paragraph. Split on
  // sentence-final punctuation so we still get numbered steps in the UI.
  return instr
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function adaptSummary(c: CocktailCacheEntry): RecipeSummary {
  return {
    id: c.id,
    source: 'local', // routes through getLocalRecipe-like lookup
    title: c.title,
    titleAr: arabic(c.id)?.[0],
    image: c.image,
    category: 'Drinks',
    categoryAr: 'مشروبات',
    servings: c.servings,
    readyInMinutes: c.minutes,
    // No nutrition: amounts like "1 part" and "fill" cannot be turned into honest numbers.
  };
}

function adaptFull(c: CocktailCacheEntry): Recipe {
  return {
    ...adaptSummary(c),
    instructions: c.instructions || undefined,
    steps: adaptSteps(c.instructions),
    ingredients: c.ingredients,
    ...(arabic(c.id) ? { ingredientsAr: drinkIngredientsAr(c.ingredients), stepsAr: arabic(c.id).slice(1) } : {}),
    tags: c.tags
      ? c.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : undefined,
  };
}

// ============================================================
// Public API
// ============================================================

export async function cdbAllSummaries(): Promise<RecipeSummary[]> {
  const cache = await loadCache();
  return cache.map(adaptSummary);
}

export async function cdbLookup(id: string): Promise<Recipe | null> {
  const cache = await loadCache();
  const fullId = id.startsWith('cdb-') ? id : `cdb-${id}`;
  const found = cache.find((c) => c.id === fullId);
  return found ? adaptFull(found) : null;
}
