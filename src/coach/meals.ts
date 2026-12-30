/**
 * Weekly meal planner.
 *
 * For each day it tries many recipe combinations. For each combination a
 * discrete coordinate descent sets recipe portions and side quantities, then
 * the combination with the lowest cost is kept. The cost covers distance from
 * the macro target, meal size balance, number of sides, and repetition.
 */
import { FITNESS_RECIPES, NOT_A_MEAL, type FitnessRecipe } from '../data/fitness-recipes';
import { allowed, dietOf, mentions, WITHOUT } from './diet';
import { FOODS, FOOD_BY_ID, SALAD, type Food, type FoodSlot } from './foods';
import { priceKnown, recipePrice, sidePrice } from './prices';
import { computeTargets, targetFor, type Targets } from './targets';
import { MACRO_KEYS, ZERO, rng, type Macros, type Profile, type Slot } from './types';

export interface Side { foodId: string; grams: number }
export interface PlannedMeal {
  slot: Slot;
  recipeId: string;
  portion: number;
  sides: Side[];
  leftover?: boolean;
  locked?: boolean;
}
export interface PlannedDay { weekday: number; target: Macros; meals: PlannedMeal[] }

const SHARES: Record<Profile['mealsPerDay'], [Slot, number][]> = {
  3: [['breakfast', 0.28], ['lunch', 0.38], ['dinner', 0.34]],
  4: [['breakfast', 0.25], ['lunch', 0.33], ['dinner', 0.29], ['snack1', 0.13]],
  5: [['breakfast', 0.23], ['lunch', 0.3], ['dinner', 0.26], ['snack1', 0.11], ['snack2', 0.1]],
};
const CATEGORIES: Record<FoodSlot, FitnessRecipe['category'][]> = {
  breakfast: ['breakfast'],
  main: ['bulk', 'mealprep', 'lean'],
  snack: ['snack', 'post-workout'],
};
export const kindOf = (s: Slot): FoodSlot => (s === 'breakfast' ? 'breakfast' : s === 'lunch' || s === 'dinner' ? 'main' : 'snack');

const BY_ID = new Map(FITNESS_RECIPES.map((r) => [r.id, r]));
export const recipeById = (id: string) => BY_ID.get(id);

const add = (a: Macros, b: Macros, k = 1): Macros => ({
  kcal: a.kcal + b.kcal * k, protein: a.protein + b.protein * k, carbs: a.carbs + b.carbs * k, fat: a.fat + b.fat * k,
});
const perServing = (r: FitnessRecipe): Macros => ({ kcal: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat });

export function mealMacros(m: PlannedMeal): Macros {
  const r = BY_ID.get(m.recipeId);
  let t = r ? add(ZERO, perServing(r), m.portion) : ZERO;
  for (const s of m.sides) {
    const food = FOOD_BY_ID.get(s.foodId);
    if (food) t = add(t, food.per100, s.grams / 100);
  }
  return t;
}
export const dayMacros = (d: PlannedDay) => d.meals.reduce((t, m) => add(t, mealMacros(m)), ZERO);

/** Dollars for one meal, and for one person's month of weeks like this one, to the nearest five. */
export function mealPrice(m: PlannedMeal): number {
  const r = BY_ID.get(m.recipeId);
  return (r ? recipePrice(r) * m.portion : 0) + m.sides.reduce((n, s) => n + sidePrice(s.foodId) * s.grams, 0);
}
const DAYS_IN_MONTH = 30;
export const monthPrice = (week: PlannedDay[]) =>
  Math.round(((week.reduce((n, d) => n + d.meals.reduce((k, m) => k + mealPrice(m), 0), 0) / week.length) * DAYS_IN_MONTH) / 5) * 5;

/** Share of the day that hits the target: 100 is a perfect day. */
export function accuracy(d: PlannedDay): number {
  const t = dayMacros(d);
  const err = MACRO_KEYS.reduce((s, k) => s + Math.min(1, Math.abs(t[k] - d.target[k]) / Math.max(1, d.target[k])), 0) / 4;
  return Math.round((1 - err) * 100);
}

export function eligible(p: Profile, kind: FoodSlot, disliked: ReadonlySet<string>, ignoreTime = false): FitnessRecipe[] {
  const seen = new Set<string>();
  return FITNESS_RECIPES.filter((r) => {
    if (seen.has(r.id) || disliked.has(r.id) || !CATEGORIES[kind].includes(r.category)) return false;
    if (NOT_A_MEAL.test(r.title)) return false;
    if (p.carbs === 'low' && r.carbs * 4 > r.calories * 0.32) return false;
    if (!ignoreTime && p.maxMinutes && r.minutes > p.maxMinutes) return false;
    if (kind === 'main' && (r.calories < 180 || r.protein < (p.diet === 'all' ? 14 : 7))) return false;
    if (kind === 'breakfast' && r.calories < 150) return false;
    if (!allowed(dietOf(r), p)) return false;
    seen.add(r.id);
    return true;
  });
}

const foodAllowed = (x: Food, p: Profile) => !x.contains.some((a) => p.avoid.includes(a)) && !p.without?.some((w) => mentions(x.en.toLowerCase(), w));

function sidesFor(p: Profile, kind: FoodSlot): Food[] {
  return FOODS.filter((x) =>
    x.slots.includes(kind)
    && (p.diet === 'all' ? x.id !== 'soychunks' && x.id !== 'peaprotein' && x.id !== 'tofu' : x.diet === 'vegan' || (p.diet === 'vegetarian' && x.diet === 'vegetarian'))
    && !(p.carbs === 'low' && (x.group === 'starch' || x.id === 'dates' || x.id === 'lentils'))
    && foodAllowed(x, p))
    .map((x) => (p.carbs === 'low' && x.group === 'fat' ? { ...x, max: x.max * 1.5 } : x));
}

const SWEET_DISH = /oat|pancake|waffle|smoothie|shake|pudding|granola|parfait|french toast|muffin|crepe|chia|porridge|banana|berry|berries|chocolate|bars?\b|bites|balls|cookie|brownie|ice cream|cheesecake|popcorn|whey|vanilla|yogh?urt bowl|\bcakes?\b|sundae|fruit|smores|apple|peanut butter/i;
const RICE_DISH = /rice|biryani|kabsa|risotto|mandi|maqluba|mansaf|quzi|pilaf|paella|burrito bowl/i;
const STARCH_DISH = /pasta|spaghetti|noodle|ramen|macaroni|roni|lasagn|pizza|burger|sandwich|wrap|taco|burrito|quesadilla|potato|bulgur|kibbeh|couscous|quinoa|freekeh|lentil|bean|koshari|toast|bagel|gnocchi|\bpie\b|dumpling|shells|spaetzle|enchilada|falafel/i;

/** Does this side make sense on the same plate as this recipe? */
export function pairs(r: FitnessRecipe, x: Food, kind: FoodSlot): boolean {
  if (kind !== 'main') return SWEET_DISH.test(r.title) ? x.sweet : kind === 'snack' || !['oats', 'milk', 'peaprotein', 'ricecake', 'dates'].includes(x.id);
  if (x.group !== 'starch') return x.id !== 'lentils' || !STARCH_DISH.test(r.title);
  if (RICE_DISH.test(r.title)) return x.id === 'rice';
  if (STARCH_DISH.test(r.title)) return x.id === 'bread' || x.id === 'ricecake';
  return true;
}

interface Var { slot: number; macros: Macros; price: number; value: number; min: number; max: number; step: number; side?: Food; recipe?: true }
const WEIGHT: Record<keyof Macros, number> = { kcal: 5, protein: 3, carbs: 1.4, fat: 1.4 };

interface Choice { slot: Slot; recipe: FitnessRecipe; share: number; leftover?: boolean; locked?: PlannedMeal; like?: PlannedMeal }

/** `cap` is the most the day should cost in dollars, or Infinity. */
function solve(choices: Choice[], sides: Record<FoodSlot, Food[]>, target: Macros, random: () => number, lowCarb: boolean, cap: number) {
  const base = choices.map(() => ZERO);
  let spent = 0;
  const vars: Var[] = [];
  choices.forEach((c, slot) => {
    if (c.locked) { base[slot] = mealMacros(c.locked); spent += mealPrice(c.locked); return; }
    const kind = kindOf(c.slot);
    if (kind === 'main') { base[slot] = add(ZERO, SALAD.per100, 1.5); spent += sidePrice(SALAD.id) * 150; }
    const m = perServing(c.recipe);
    const ideal = (target.kcal * c.share * 0.75) / Math.max(1, m.kcal);
    vars.push({ slot, macros: m, price: recipePrice(c.recipe), recipe: true, value: c.like?.portion ?? Math.min(2, Math.max(0.5, Math.round(ideal * 4) / 4)), min: 0.5, max: 2, step: 0.25 });
    for (const s of sides[kind]) {
      // A repeated day keeps its foods. Otherwise a random subset of sides keeps the week varied.
      const same = c.like?.sides.find((x) => x.foodId === s.id);
      if (c.like ? !same : random() < 0.35 || !pairs(c.recipe, s, kind)) continue;
      vars.push({ slot, side: s, macros: add(ZERO, s.per100, 0.01), price: sidePrice(s.id), value: same?.grams ?? 0, min: 0, max: s.max, step: s.step });
    }
  });

  const total = base.reduce((t, b) => add(t, b), ZERO);
  const slotKcal = base.map((b) => b.kcal);
  for (const v of vars) { Object.assign(total, add(total, v.macros, v.value)); slotKcal[v.slot] += v.macros.kcal * v.value; spent += v.price * v.value; }

  const cost = (v?: Var, d = 0) => {
    let c = 0;
    for (const k of MACRO_KEYS) {
      const e = (total[k] + (v ? v.macros[k] * d : 0) - target[k]) / Math.max(30, target[k]);
      c += WEIGHT[k] * e * e * 100;
    }
    // Over the budget costs as much as missing the numbers does.
    c += Math.max(0, (spent + (v ? v.price * d : 0)) / cap - 0.97) * 45;
    const counts = choices.map(() => 0);
    const groups = new Set<string>();
    choices.forEach((ch, i) => {
      const kc = slotKcal[i] + (v && v.slot === i ? v.macros.kcal * d : 0);
      const e = kc / target.kcal - ch.share;
      c += e * e * 25;
    });
    for (const x of vars) {
      const val = x === v ? x.value + d : x.value;
      if (x.recipe) c += Math.abs(val - 1) * 0.05;
      else if (val > 0) {
        counts[x.slot] += 1;
        c += 0.03 + 0.04 * (val / x.max);
        const g = `${x.slot}${x.side!.group}`;
        if (groups.has(g) && !(lowCarb && x.side!.group === 'fat')) c += 6;
        groups.add(g);
      }
    }
    for (const n of counts) if (n > 3) c += (n - 3) * 0.8;
    return c;
  };

  let current = cost();
  for (let i = 0; i < 90; i++) {
    let best = current - 1e-6; let pick: Var | null = null; let delta = 0;
    for (const v of vars) for (const n of [-4, -1, 1, 4]) {
      const d = Math.min(v.max, Math.max(v.min, v.value + n * v.step)) - v.value;
      if (!d) continue;
      const c = cost(v, d);
      if (c < best) { best = c; pick = v; delta = d; }
    }
    if (!pick) break;
    Object.assign(total, add(total, pick.macros, delta));
    slotKcal[pick.slot] += pick.macros.kcal * delta;
    spent += pick.price * delta;
    pick.value += delta;
    current = best;
  }

  const meals: PlannedMeal[] = choices.map((c, i) => {
    if (c.locked) return c.locked;
    const list: Side[] = vars.filter((v) => v.slot === i && v.side && v.value > 0.01)
      .map((v) => ({ foodId: v.side!.id, grams: Math.round(v.value * 10) / 10 }));
    if (kindOf(c.slot) === 'main') list.push({ foodId: SALAD.id, grams: 150 });
    return {
      slot: c.slot, recipeId: c.recipe.id, portion: vars.find((v) => v.slot === i && v.recipe)!.value, sides: list,
      ...(c.leftover ? { leftover: true } : {}),
    };
  });
  return { meals, cost: current };
}

/** On the smallest budget the everyday dishes come first: our own Arab ones, and those with few ingredients. */
const fuss = (r: FitnessRecipe) => (r.id.startsWith('af-') ? 0 : 0.4 + Math.max(0, r.ingredients.length - 6) * 0.15);

interface DayInput {
  p: Profile; target: Macros; weekday: number; random: () => number; tries: number;
  /** Plan only these meals; their shares grow to fill the target. */
  only?: ReadonlySet<Slot>;
  used: Map<string, number>; pools: Record<FoodSlot, FitnessRecipe[]>; sides: Record<FoodSlot, Food[]>; cap: number;
  /** `meal` stays exactly as it is; `like` keeps its foods and may change their amounts. */
  fixed?: Partial<Record<Slot, { recipeId: string; leftover?: boolean; meal?: PlannedMeal; like?: PlannedMeal }>>;
}

function buildDay(o: DayInput): PlannedDay {
  let best: { meals: PlannedMeal[]; cost: number } | null = null;
  const draw = (pool: FitnessRecipe[], taken: Set<string>) => {
    // Least used recipes first, so nothing repeats until the pool runs out.
    const free = pool.filter((r) => !taken.has(r.id));
    const from = free.length ? free : pool;
    const least = Math.min(...from.map((r) => o.used.get(r.id) ?? 0));
    const fresh = from.filter((r) => (o.used.get(r.id) ?? 0) === least);
    return fresh[Math.floor(o.random() * fresh.length)];
  };
  const slots = SHARES[o.p.mealsPerDay].filter(([slot]) => !o.only || o.only.has(slot));
  const whole = slots.reduce((n, [, share]) => n + share, 0);
  for (let i = 0; i < o.tries; i++) {
    const taken = new Set<string>();
    const choices: Choice[] = [];
    for (const [slot, part] of slots) {
      const share = part / whole;
      const fx = o.fixed?.[slot];
      const recipe = (fx && BY_ID.get(fx.recipeId)) ?? draw(o.pools[kindOf(slot)], taken);
      if (!recipe) continue;
      taken.add(recipe.id);
      choices.push({ slot, share, recipe, leftover: fx?.leftover, locked: fx?.meal, like: fx?.like });
    }
    const r = solve(choices, o.sides, o.target, o.random, o.p.carbs === 'low', o.cap);
    const mains = choices.filter((c) => kindOf(c.slot) === 'main').map((c) => dietOf(c.recipe).source);
    if (mains.length === 2 && mains[0] === mains[1]) r.cost += 0.25;
    if (o.p.budget === 100) r.cost += choices.reduce((n, c) => n + fuss(c.recipe), 0);
    if (!best || r.cost < best.cost) best = r;
  }
  return { weekday: o.weekday, target: o.target, meals: best?.meals ?? [] };
}

/** What a dish gives for its price. Protein counts more, because it is the dear part of a day. */
const worth = (kcal: number, protein: number) => kcal + protein * 8;
/** Enough dishes left to choose from after the dear ones are out. */
const KEEP: Record<FoodSlot, number> = { breakfast: 8, main: 24, snack: 6 };

function setup(p: Profile, disliked: ReadonlySet<string>) {
  const cap = p.budget ? p.budget / DAYS_IN_MONTH : Infinity;
  const day = computeTargets(p).average;
  const fair = (cap / worth(day.kcal, day.protein)) * 1.25;
  const dear = (r: FitnessRecipe) => recipePrice(r) / worth(r.calories, r.protein);
  const pool = (k: FoodSlot) => {
    const quick = eligible(p, k, disliked);
    const all = quick.length >= 4 ? quick : eligible(p, k, disliked, true);
    if (cap === Infinity) return all;
    const priced = all.filter(priceKnown);
    const cheap = priced.filter((r) => dear(r) <= fair);
    return cheap.length >= KEEP[k] ? cheap : [...(priced.length >= KEEP[k] ? priced : all)].sort((a, b) => dear(a) - dear(b)).slice(0, KEEP[k]);
  };
  return {
    cap,
    pools: { breakfast: pool('breakfast'), main: pool('main'), snack: pool('snack') },
    sides: { breakfast: sidesFor(p, 'breakfast'), main: sidesFor(p, 'main'), snack: sidesFor(p, 'snack') },
  };
}

/** Enough different dishes for a week without repeating one too soon. */
const ENOUGH: Record<FoodSlot, number> = { breakfast: 8, main: 16, snack: 8 };
/** On a dirty bulk the dishes are the richer ones, so the plates stay a normal size. */
const RICH: Record<FoodSlot, number> = { breakfast: 300, main: 400, snack: 280 };
function richer(pools: Record<FoodSlot, FitnessRecipe[]>): Record<FoodSlot, FitnessRecipe[]> {
  const pick = (k: FoodSlot) => { const rich = pools[k].filter((r) => r.calories >= RICH[k]); return rich.length >= ENOUGH[k] ? rich : pools[k]; };
  return { breakfast: pick('breakfast'), main: pick('main'), snack: pick('snack') };
}

export const repeats = (p: Profile) => p.repeat === 'same' || p.repeat === 'few';
/** Days with the same number share their dishes. */
const groupOf = (p: Profile, weekday: number) => (p.repeat === 'same' ? 0 : p.repeat === 'few' ? weekday % 2 : weekday);
export const sameDishes = (a: PlannedDay, b: PlannedDay) => a.meals.length === b.meals.length && a.meals.every((m) => b.meals.some((x) => x.slot === m.slot && x.recipeId === m.recipeId));

/** The week as groups of days that have the same dishes. */
export const dayGroups = (week: PlannedDay[]) => week.reduce<PlannedDay[][]>((groups, d) => {
  const same = groups.find((g) => sameDishes(g[0], d));
  if (same) same.push(d); else groups.push([d]);
  return groups;
}, []);

/** `day` with the foods of `model`. Only the amounts differ, where a rest day needs less than a training day. */
function follow(p: Profile, model: PlannedDay, day: Pick<PlannedDay, 'weekday' | 'target'>, shared: ReturnType<typeof setup>): PlannedDay {
  if (MACRO_KEYS.every((k) => model.target[k] === day.target[k])) return { weekday: day.weekday, target: day.target, meals: model.meals.map((m) => ({ ...m, sides: m.sides.map((s) => ({ ...s })) })) };
  const fixed: DayInput['fixed'] = {};
  model.meals.forEach((m) => { fixed[m.slot] = { recipeId: m.recipeId, like: m }; });
  const next = buildDay({ p, target: day.target, weekday: day.weekday, random: rng(1), tries: 1, used: new Map(), fixed, ...shared });
  next.meals.forEach((m) => { if (model.meals.some((x) => x.slot === m.slot && x.locked)) m.locked = true; });
  return next;
}

/** Puts a changed day in the week. In a plan that repeats, the days that were like it change with it. */
export function putDay(p: Profile, week: PlannedDay[], day: PlannedDay, disliked: ReadonlySet<string>): PlannedDay[] {
  const old = week.find((d) => d.weekday === day.weekday);
  const shared = repeats(p) && old ? setup(p, disliked) : null;
  return week.map((d) => (d.weekday === day.weekday ? day : shared && sameDishes(old!, d) ? follow(p, day, d, shared) : d));
}

export function planWeek(p: Profile, t: Targets, seed: number, disliked: ReadonlySet<string> = new Set(), previous?: PlannedDay[]): PlannedDay[] {
  const random = rng(seed);
  const all = setup(p, disliked);
  const shared = t.bulk === 'dirty' ? { ...all, pools: richer(all.pools) } : all;
  const used = new Map<string, number>();
  const count = (id: string) => used.set(id, (used.get(id) ?? 0) + 1);
  previous?.forEach((d) => d.meals.forEach((m) => m.locked && count(m.recipeId)));
  const days: PlannedDay[] = [];
  for (let weekday = 0; weekday < 7; weekday++) {
    const target = targetFor(p, t, weekday);
    const model = days.find((d) => groupOf(p, d.weekday) === groupOf(p, weekday));
    if (model) { days.push(follow(p, model, { weekday, target }, shared)); continue; }
    const fixed: DayInput['fixed'] = {};
    const dinner = days[weekday - 1]?.meals.find((m) => m.slot === 'dinner');
    if (p.batch && !repeats(p) && dinner) fixed.lunch = { recipeId: dinner.recipeId, leftover: true };
    previous?.[weekday]?.meals.forEach((m) => { if (m.locked) fixed[m.slot] = { recipeId: m.recipeId, meal: m }; });
    const day = buildDay({ p, target, weekday, random, tries: p.repeat === 'same' ? 260 : repeats(p) ? 150 : p.budget ? 60 : 36, used, fixed, ...shared });
    day.meals.forEach((m) => { if (!m.leftover && !m.locked) count(m.recipeId); });
    days.push(day);
  }
  return days;
}

export interface Alternative { recipe: FitnessRecipe; day: PlannedDay; accuracy: number }

/** The smallest number of recipes left for any meal of the day. */
/** How the library narrows down to the recipes that suit someone. */
export function foodFunnel(p: Profile, disliked: ReadonlySet<string>): { all: number; blocked: number; left: number } {
  const { pools } = setup(p, disliked);
  return {
    all: BY_ID.size, blocked: [...BY_ID.values()].filter((r) => !allowed(dietOf(r), p)).length,
    left: new Set([...pools.breakfast, ...pools.main, ...pools.snack].map((r) => r.id)).size,
  };
}

export interface ScanRow { recipe: FitnessRecipe; fits: boolean; why?: [en: string, ar: string] }
const AVOID_NAME: Record<Profile['avoid'][number], [en: string, ar: string]> = { dairy: ['Dairy', 'ألبان'], gluten: ['Gluten', 'جلوتين'], nuts: ['Nuts', 'مكسرات'], egg: ['Eggs', 'بيض'], fish: ['Fish', 'سمك'] };
/** Every recipe with the planner's verdict on it, in library order. */
export function scanRecipes(p: Profile, disliked: ReadonlySet<string>): ScanRow[] {
  const { pools } = setup(p, disliked);
  const fits = new Set([...pools.breakfast, ...pools.main, ...pools.snack].map((r) => r.id));
  return [...BY_ID.values()].map((recipe) => {
    if (fits.has(recipe.id)) return { recipe, fits: true };
    const d = dietOf(recipe);
    const a = p.avoid.find((v) => !allowed(d, { diet: 'all', avoid: [v] }));
    const w = p.without?.find((v) => !allowed(d, { diet: 'all', avoid: [], without: [v] }));
    return { recipe, fits: false, why: a ? AVOID_NAME[a] : w ? [WITHOUT[w].en, WITHOUT[w].ar] : undefined };
  });
}

export function choicesLeft(p: Profile, disliked: ReadonlySet<string>): number {
  const { pools } = setup(p, disliked);
  return Math.min(pools.breakfast.length, pools.main.length, ...(p.mealsPerDay > 3 ? [pools.snack.length] : []));
}

/**
 * Fits a week to changed food rules. Days that already follow them stay as they
 * are; on the others only the meals that break a rule get a new recipe, and the
 * amounts of that day are worked out again.
 */
export function adaptWeek(p: Profile, week: PlannedDay[], seed: number, disliked: ReadonlySet<string>): { week: PlannedDay[]; changed: number } {
  const shared = setup(p, disliked);
  const random = rng(seed);
  const used = new Map<string, number>();
  const count = (id: string) => used.set(id, (used.get(id) ?? 0) + 1);
  const bad = (id: string) => { const r = BY_ID.get(id); return !r || disliked.has(id) || !allowed(dietOf(r), p); };
  const badSide = (m: PlannedMeal) => m.sides.some((s) => { const f = FOOD_BY_ID.get(s.foodId); return !f || !foodAllowed(f, p); });
  week.forEach((d) => d.meals.forEach((m) => !bad(m.recipeId) && count(m.recipeId)));
  let changed = 0;
  const next: PlannedDay[] = [];
  week.forEach((d, i) => {
    const twin = repeats(p) ? week.findIndex((x) => sameDishes(x, d)) : i;
    if (twin < i) { next.push(next[twin] === week[twin] ? d : follow(p, next[twin], d, shared)); return; }
    const dinner = next[i - 1]?.meals.find((m) => m.slot === 'dinner')?.recipeId;
    const stale = (m: PlannedMeal) => Boolean(m.leftover && dinner && dinner !== m.recipeId);
    if (!d.meals.some((m) => bad(m.recipeId) || badSide(m) || stale(m))) { next.push(d); return; }
    const fixed: DayInput['fixed'] = {};
    d.meals.forEach((m) => {
      if (stale(m)) fixed[m.slot] = { recipeId: dinner!, leftover: true };
      else if (!bad(m.recipeId)) fixed[m.slot] = { recipeId: m.recipeId, leftover: m.leftover, meal: m.locked && !badSide(m) ? m : undefined };
    });
    const day = buildDay({ p, target: d.target, weekday: d.weekday, random, tries: 24, used, fixed, ...shared });
    day.meals.forEach((m) => {
      const before = d.meals.find((x) => x.slot === m.slot);
      if (before?.recipeId === m.recipeId) { if (before.locked) m.locked = true; return; }
      changed += 1; count(m.recipeId);
    });
    next.push(day);
  });
  return { week: next, changed };
}

/**
 * Works out the rest of today again after something unplanned: a meal eaten
 * out, or a meal that was skipped. Eaten meals stay, the other recipes stay,
 * their amounts change. A snack is dropped only when there is no room for it.
 */
export function repairDay(p: Profile, day: PlannedDay, done: ReadonlySet<Slot>, skipped: ReadonlySet<Slot>, had: Macros, disliked: ReadonlySet<string>): PlannedMeal[] {
  const open = day.meals.filter((m) => !done.has(m.slot) && !skipped.has(m.slot));
  if (!open.length) return day.meals;
  const room = add(day.target, had, -1);
  const target: Macros = { kcal: Math.max(150, room.kcal), protein: Math.max(0, room.protein), carbs: Math.max(0, room.carbs), fat: Math.max(0, room.fat) };
  const shared = setup(p, disliked);
  const fixed: DayInput['fixed'] = {};
  open.forEach((m) => { fixed[m.slot] = { recipeId: m.recipeId, leftover: m.leftover }; });
  const fit = (meals: PlannedMeal[]) => buildDay({ p, target, weekday: day.weekday, random: rng(day.weekday * 7919 + 17), tries: 16, used: new Map(), fixed, only: new Set(meals.map((m) => m.slot)), ...shared }).meals;
  let kept = fit(open);
  const total = (meals: PlannedMeal[]) => meals.reduce((n, m) => n + mealMacros(m).kcal, 0);
  const mains = open.filter((m) => !m.slot.startsWith('snack'));
  if (total(kept) > target.kcal * 1.06 && mains.length && mains.length < open.length) kept = fit(mains);
  const plain = new Map(kept.map((m) => [m.slot, m]));
  return day.meals.flatMap((m) => (open.includes(m) ? (plain.has(m.slot) ? [plain.get(m.slot)!] : []) : [m]));
}

/** Recipes that could take a meal. With `any`, also dishes usually eaten at another time of day. */
export function candidates(p: Profile, week: PlannedDay[], slot: Slot, disliked: ReadonlySet<string>, any = false): FitnessRecipe[] {
  const { pools } = setup(p, disliked);
  const inWeek = new Set(week.flatMap((d) => d.meals.map((m) => m.recipeId)));
  const own = pools[kindOf(slot)];
  return [...new Set(any ? [...own, ...pools.main, ...pools.breakfast, ...pools.snack] : own)].filter((r) => !inWeek.has(r.id));
}

/** The day with each of these recipes in one meal, best fit first; the other recipes of the day stay the same. */
export function fitAll(recipes: FitnessRecipe[], p: Profile, day: PlannedDay, slot: Slot, disliked: ReadonlySet<string>): Alternative[] {
  const shared = setup(p, disliked);
  return recipes.map((recipe) => {
    const fixed: DayInput['fixed'] = {};
    day.meals.forEach((m) => { fixed[m.slot] = m.slot === slot ? { recipeId: recipe.id } : { recipeId: m.recipeId, leftover: m.leftover, meal: m.locked ? m : undefined }; });
    const next = buildDay({ p, target: day.target, weekday: day.weekday, random: rng(recipe.id.length * 7919 + day.weekday), tries: 5, used: new Map(), fixed, ...shared });
    return { recipe, day: next, accuracy: accuracy(next) };
  }).sort((a, b) => b.accuracy - a.accuracy);
}

/** A short choice with different proteins, not eight chicken dishes. */
export function pickAlternatives(list: Alternative[], limit = 8): Alternative[] {
  const out: Alternative[] = []; const per = new Map<string, number>();
  for (const a of list) {
    const s = dietOf(a.recipe).source;
    if ((per.get(s) ?? 0) >= 2) continue;
    per.set(s, (per.get(s) ?? 0) + 1); out.push(a);
    if (out.length === limit) return out;
  }
  for (const a of list) { if (out.length === limit) break; if (!out.includes(a)) out.push(a); }
  return out;
}

export const alternatives = (p: Profile, week: PlannedDay[], weekday: number, slot: Slot, disliked: ReadonlySet<string>, limit = 8) =>
  pickAlternatives(fitAll(candidates(p, week, slot, disliked), p, week[weekday], slot, disliked), limit);
