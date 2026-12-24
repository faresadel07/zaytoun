import type { Recipe, RecipeSummary, SearchFilters, SearchResponse } from '../types/recipe';
import { FITNESS_RECIPES, FITNESS_RECIPE_CATEGORIES, type FitnessRecipe } from '../data/fitness-recipes';
import { LOCAL_RECIPES, getLocalRecipe } from '../data/local-recipes';
import { catalogue, findRecipes } from './catalogue';
import { cdbLookup } from './cocktaildb';
import { RecipeApiError } from './error';
import { fkLookup } from './forkify';
import { mealdbRecipe } from './mealdb';

function adaptFitnessRecipe(r: FitnessRecipe): Recipe {
  return {
    id: `fr-${r.id}`,
    source: 'local',
    title: r.title,
    image: r.image,
    category: FITNESS_RECIPE_CATEGORIES.find((c) => c.id === r.category)?.nameEn ?? r.category,
    area: 'Fitness',
    servings: r.servings,
    readyInMinutes: r.minutes,
    instructions: r.steps.join(' '),
    steps: r.steps,
    ingredients: r.ingredients.map((line) => ({ name: line, original: line })),
    nutrition: { calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat },
    titleAr: r.titleAr,
    categoryAr: FITNESS_RECIPE_CATEGORIES.find((c) => c.id === r.category)?.nameAr,
    areaAr: 'لياقة',
    ingredientsAr: r.ingredientsAr.map((line) => ({ name: line, original: line })),
    stepsAr: r.stepsAr,
    youtube: r.videoId || undefined,
  };
}

const wrap = async <T,>(work: () => Promise<T>): Promise<T> => {
  try { return await work(); } catch (e) {
    throw e instanceof RecipeApiError ? e : new RecipeApiError(String(e), 'network');
  }
};

/** Up to `count` different recipes, picked at random. */
export const getRandomRecipes = (count: number): Promise<RecipeSummary[]> => wrap(async () => {
  const pool = [...(await catalogue())];
  const out: RecipeSummary[] = [];
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].item);
  return out;
});

export const getRecipeById = (id: string): Promise<Recipe> => wrap(async () => {
  let r: Recipe | null | undefined;
  if (id.startsWith('lo-')) r = getLocalRecipe(id) ?? LOCAL_RECIPES.find((x) => x.id === id);
  else if (id.startsWith('fr-')) { const f = FITNESS_RECIPES.find((x) => x.id === id.slice(3)); r = f && adaptFitnessRecipe(f); }
  // Forkify is no longer listed, but old favourites still open.
  else if (id.startsWith('fk-')) r = await fkLookup(id);
  else if (id.startsWith('cdb-')) r = await cdbLookup(id);
  else r = await mealdbRecipe(id);
  if (!r) throw new RecipeApiError('Recipe not found', 'not-found');
  return r;
});

export const searchRecipes = (filters: SearchFilters = {}): Promise<SearchResponse> => wrap(async () => {
  const found = await findRecipes(filters);
  const from = filters.offset ?? 0;
  return { results: found.slice(from, from + (filters.number ?? 24)), total: found.length };
});

/** Recipes from the same category; those with the closest protein come first. */
export const getSimilarRecipes = (recipe: Pick<Recipe, 'id' | 'category' | 'nutrition'>, count = 4): Promise<RecipeSummary[]> => wrap(async () => {
  const all = await catalogue();
  const mine = all.find((e) => e.item.id === recipe.id);
  const cat = mine?.cats[0] ?? recipe.category;
  const same = all.filter((e) => e.item.id !== recipe.id && cat && e.cats.includes(cat)).map((e) => e.item);
  const p = recipe.nutrition?.protein;
  if (p != null) same.sort((a, b) => Math.abs((a.nutrition?.protein ?? 999) - p) - Math.abs((b.nutrition?.protein ?? 999) - p));
  return same.slice(0, count);
});
