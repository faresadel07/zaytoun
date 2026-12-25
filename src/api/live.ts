import type { Recipe, RecipeSummary } from '../types/recipe';
import { allowed, analyse, halalMeal } from '../coach/diet';
import type { Profile } from '../coach/types';
import { arArea, arCategory } from '../i18n/data-translations';

/**
 * TheMealDB asked directly from the visitor's browser. Only a letter or a recipe
 * number is sent; what the visitor eats is matched here, on the device.
 */
const API = 'https://www.themealdb.com/api/json/v1/1';
const PHOTOS = 'https://www.themealdb.com/images/';
type Meal = Record<string, string | null | undefined>;

export interface Outside { seen: number; fits: RecipeSummary[] }

async function ask(path: string): Promise<Meal[]> {
  const res = await fetch(`${API}/${path}`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { meals } = (await res.json()) as { meals?: unknown };
  return Array.isArray(meals) ? (meals as Meal[]).filter((m) => m && /^\d+$/.test(m.idMeal ?? '') && !!m.strMeal && !!m.strMealThumb?.startsWith(PHOTOS)) : [];
}

function parts(m: Meal) {
  const out: { name: string; measure?: string; original: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = m[`strIngredient${i}`]?.trim();
    const measure = m[`strMeasure${i}`]?.trim() || undefined;
    if (name) out.push({ name, measure, original: measure ? `${measure} ${name}` : name });
  }
  return out;
}

const summary = (m: Meal): RecipeSummary => ({
  id: `mdb-${m.idMeal}`, source: 'mealdb', title: m.strMeal!, image: m.strMealThumb!, category: m.strCategory ?? undefined, categoryAr: arCategory(m.strCategory ?? ''),
  area: m.strArea ?? undefined, areaAr: arArea(m.strArea ?? ''), hasVideo: !!m.strYoutube,
});
const isHalal = (m: Meal) => halalMeal(m.strMeal!, parts(m).map((i) => i.name.toLowerCase()), m.strInstructions ?? '', m.strCategory);

/** Meals under three letters, a different three each visit. Asked once per visit. */
const LETTERS = [...'abcfkmpst'];
let asked: Promise<Meal[]> | null = null;
export function outsideMeals(): Promise<Meal[]> {
  return (asked ??= Promise.all([...LETTERS].sort(() => Math.random() - 0.5).slice(0, 3).map((x) => ask(`search.php?f=${x}`)))
    .then((lists) => lists.flat().sort(() => Math.random() - 0.5))
    .catch((e) => { asked = null; throw e; }));
}

/** Main dishes and breakfasts among them that this person can eat. */
export function suitable(meals: Meal[], p: Pick<Profile, 'diet' | 'avoid' | 'without'>, known: ReadonlyMap<string, RecipeSummary>): Outside {
  const fits = meals.filter((m) => !['Dessert', 'Side', 'Starter'].includes(m.strCategory ?? '') && isHalal(m)
    && allowed(analyse(m.strMeal!, [...parts(m).map((i) => i.name), m.strInstructions ?? '']), p));
  return { seen: meals.length, fits: fits.map((m) => known.get(m.idMeal!) ?? summary(m)) };
}

/** A recipe the source has and our own copy does not. */
export async function liveRecipe(id: string): Promise<Recipe | null> {
  const n = id.replace(/^mdb-/, '');
  if (!/^\d+$/.test(n)) return null;
  const m = (await ask(`lookup.php?i=${n}`))[0];
  if (!m || !isHalal(m)) return null;
  const link = m.strSource?.startsWith('http') ? m.strSource : `https://www.themealdb.com/meal/${n}`;
  return {
    ...summary(m), ingredients: parts(m), youtube: m.strYoutube || undefined, sourceUrl: link, sourceName: new URL(link).hostname.replace('www.', ''),
    steps: (m.strInstructions ?? '').split(/\r?\n|\r/).map((s) => s.trim()).filter((s) => s && !/^(?:step)?\s*\d*\s*[.:)-]*$/i.test(s)),
  };
}
