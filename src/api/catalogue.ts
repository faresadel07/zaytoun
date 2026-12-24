import { ARAB_FIT_RECIPES } from '../data/arab-fit-recipes';
import { FAMOUS_DISHES, PALESTINIAN_DISHES } from '../data/arab-cuisine';
import { FITNESS_RECIPES } from '../data/fitness-recipes';
import { LOCAL_RECIPES } from '../data/local-recipes';
import { analyse, dietOf } from '../coach/diet';
import { arArea, arCategory } from '../i18n/data-translations';
import type { RecipeSummary, SearchFilters } from '../types/recipe';
import { dishImage } from '../lib/dish-image';
import { cdbAllSummaries } from './cocktaildb';
import { fold, matchRecipes, type Entry } from './match';
import { mealdbList } from './mealdb';

/**
 * One list of every recipe on the site, whatever it came from, so that a
 * search for "منسف" and a filter for "high protein" look in the same place.
 */
const entry = (item: RecipeSummary, words: string, cats: (string | undefined)[] = [item.category]): Entry => ({
  item, cats: cats.filter((c): c is string => !!c), title: fold(`${item.title} ${item.titleAr ?? ''}`), words: fold(words),
});

const SOURCE_CATEGORY: Record<string, string | undefined> = { chicken: 'Chicken', beef: 'Beef', fish: 'Seafood' };

export function fitnessSummary(r: (typeof FITNESS_RECIPES)[number]): RecipeSummary {
  const main = r.category === 'breakfast' ? 'Breakfast' : SOURCE_CATEGORY[dietOf(r).source] ?? (dietOf(r).vegetarian ? 'Vegetarian' : 'Snack');
  return {
    id: `fr-${r.id}`, source: 'local', title: r.title, titleAr: r.titleAr, image: r.image, category: main, categoryAr: arCategory(main),
    readyInMinutes: r.minutes, servings: r.servings, nutrition: { calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat },
  };
}

const dietSafe = (title: string, ingredients: string[]) => analyse(title, ingredients).halal;

function own(): Entry[][] {
  const arabic = new Set(ARAB_FIT_RECIPES.map((r) => r.id));
  const dishes = [...FAMOUS_DISHES, ...PALESTINIAN_DISHES].map((d) => entry(
    { id: `ar-${d.id}`, source: 'local', title: d.name, titleAr: d.nameAr, image: dishImage(d), category: 'Arabic', categoryAr: 'عربي', area: 'Arabic', areaAr: 'عربي', hasVideo: true, href: `/arab-cuisine#dish-${d.id}` },
    [d.name, d.nameAr, d.origin, d.ingredients.join(' '), d.ingredientsAr?.join(' ')].join(' '),
  ));
  const fitness = FITNESS_RECIPES.map((r) => {
    const item = fitnessSummary(r); const diet = dietOf(r);
    if (arabic.has(r.id)) Object.assign(item, { area: 'Arabic', areaAr: 'عربي' });
    return entry(item, [r.title, r.titleAr, r.ingredients.join(' '), r.ingredientsAr.join(' ')].join(' '), [
      item.category, SOURCE_CATEGORY[diet.source], diet.vegetarian ? 'Vegetarian' : undefined, diet.vegan ? 'Vegan' : undefined,
      r.category === 'snack' ? 'Snack' : undefined, /pasta|spaghetti|penne|macaroni|lasagn/i.test(r.title) ? 'Pasta' : undefined, arabic.has(r.id) ? 'Arabic' : undefined,
    ]);
  });
  const local = LOCAL_RECIPES.filter((r) => dietSafe(r.title, r.ingredients?.map((i) => i.name) ?? [])).map((r) => entry({
    id: r.id, source: 'local', title: r.title, titleAr: r.titleAr, image: r.image, category: r.category, categoryAr: r.categoryAr ?? arCategory(r.category),
    area: r.area, areaAr: r.areaAr ?? arArea(r.area), readyInMinutes: r.readyInMinutes, servings: r.servings, hasVideo: !!r.youtube,
  }, [r.title, r.titleAr, r.area, r.tags?.join(' '), ...(r.ingredients ?? []).map((i) => i.name), ...(r.ingredientsAr ?? []).map((i) => i.name)].join(' '), [r.category, ...(r.tags ?? [])]));
  const arabFirst = [...fitness.filter((e) => e.item.area === 'Arabic'), ...fitness.filter((e) => e.item.area !== 'Arabic')];
  return [dishes, arabFirst, local];
}

let all: Promise<Entry[]> | null = null;
export function catalogue(): Promise<Entry[]> {
  return (all ??= Promise.all([mealdbList(), cdbAllSummaries()]).then(([meals, drinks]) => {
    const groups = [...own(), meals.map((m) => entry(m.item, m.words)), drinks.map((d) => entry({ ...d, category: 'Drinks', categoryAr: 'مشروبات', area: undefined }, d.title))];
    // Deal from each group in turn: the first page shows the range of the site.
    const out: Entry[] = [];
    for (let i = 0; out.length < groups.reduce((n, g) => n + g.length, 0); i++) for (const g of groups) if (g[i]) out.push(g[i]);
    return out;
  }).catch((e) => { all = null; throw e; }));
}

export async function findRecipes(f: SearchFilters): Promise<RecipeSummary[]> {
  let list = await catalogue();
  if (f.category) list = list.filter((e) => e.cats.includes(f.category!));
  if (f.area) list = list.filter((e) => e.item.area === f.area);
  if (f.goal === 'protein') list = list.filter((e) => (e.item.nutrition?.protein ?? 0) >= 30);
  if (f.goal === 'light') list = list.filter((e) => e.item.nutrition && e.item.nutrition.calories <= 400);
  if (f.goal === 'quick') list = list.filter((e) => e.item.readyInMinutes != null && e.item.readyInMinutes <= 20);
  if (f.query?.trim()) list = matchRecipes(list, f.query);
  return list.map((e) => e.item);
}
