import type { Ingredient, Recipe, RecipeSummary } from '../types/recipe';
import { arArea, arCategory } from '../i18n/data-translations';
import { liveRecipe } from './live';

/**
 * TheMealDB, served from our own files (see scripts/build-meals.mjs). Lists
 * and search use one small index; a recipe's text is fetched when opened.
 */
interface IndexRow {
  id: string;
  t: string;
  a: string;
  img: string;
  c: string;
  r: string;
  /** Ingredient names in English, comma separated. */
  n: string;
  /** Has a video. */
  v?: 1;
  /** Contains pork or alcohol: opens from a direct link, never listed. */
  x?: 1;
}
interface MealFile {
  ingredients: Omit<Ingredient, 'original'>[];
  instructions: string;
  tags: string;
  youtube: string;
  source: string;
  ar?: { ingredients: Omit<Ingredient, 'original'>[]; steps: string[] };
}

let index: Promise<IndexRow[]> | null = null;
const loadIndex = () => (index ??= import('../data/mealdb-index.json').then((m) => m.default as IndexRow[]).catch((e) => { index = null; throw e; }));

function summary(m: IndexRow): RecipeSummary {
  return {
    id: `mdb-${m.id}`,
    source: 'mealdb',
    title: m.t,
    titleAr: m.a || undefined,
    image: `https://www.themealdb.com/images/media/meals/${m.img}`,
    category: m.c || undefined,
    categoryAr: arCategory(m.c),
    area: m.r || undefined,
    areaAr: arArea(m.r),
    hasVideo: m.v === 1,
  };
}

/** Dishes we already have, by number, with their Arabic names. */
export async function mealdbKnown(): Promise<Map<string, RecipeSummary>> {
  return new Map((await loadIndex()).map((m) => [m.id, summary(m)]));
}

/** Everything we list, with the words each recipe can be found by. */
export async function mealdbList(): Promise<{ item: RecipeSummary; words: string }[]> {
  return (await loadIndex()).filter((m) => !m.x).map((m) => ({ item: summary(m), words: `${m.t} ${m.a} ${m.n} ${m.c} ${m.r}` }));
}

const full = (list: Omit<Ingredient, 'original'>[]): Ingredient[] => list.map((i) => ({ ...i, original: i.measure ? `${i.measure} ${i.name}` : i.name }));
/** Some sources number their steps on a line of their own. */
const isLabel = (s: string) => /^(?:step|الخطوة|خطوة)?\s*\d*\s*[.:)-]*$/i.test(s);
const steps = (lines: string[]) => lines.map((s) => s.trim()).filter((s) => s && !isLabel(s));

export async function mealdbRecipe(id: string): Promise<Recipe | null> {
  const row = (await loadIndex()).find((m) => m.id === id.replace(/^mdb-/, ''));
  // Added at the source after our copy was made.
  if (!row) return liveRecipe(id);
  const res = await fetch(`/meals/${row.id}.json`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const f = (await res.json()) as MealFile;
  let host: string | undefined;
  try { host = f.source ? new URL(f.source).hostname.replace('www.', '') : undefined; } catch { /* not a link */ }
  return {
    ...summary(row),
    steps: steps(f.instructions.split(/\r?\n|\r/)),
    ingredients: full(f.ingredients),
    tags: f.tags ? f.tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
    youtube: f.youtube || undefined,
    sourceUrl: host ? f.source : undefined,
    sourceName: host,
    ...(f.ar ? { ingredientsAr: full(f.ar.ingredients), stepsAr: steps(f.ar.steps) } : {}),
  };
}
