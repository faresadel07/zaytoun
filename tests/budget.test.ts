import { beforeAll, describe, expect, it } from 'vitest';
import { adaptWeek, dayGroups, dayMacros, fitAll, monthPrice, planWeek, putDay, recipeById, type PlannedDay } from '../src/coach/meals';
import { PRICE, recipePrice, sidePrice } from '../src/coach/prices';
import { FOODS } from '../src/coach/foods';
import { ITEMS } from '../src/coach/ingredients';
import { FITNESS_RECIPES } from '../src/data/fitness-recipes';
import { computeTargets } from '../src/coach/targets';
import { DEFAULT_PROFILE } from '../src/coach/ui/helpers';
import type { Profile } from '../src/coach/types';

const NONE = new Set<string>();
const make = (x: Partial<Profile>, seed = 1) => { const p = { ...DEFAULT_PROFILE, ...x }; return { p, week: planWeek(p, computeTargets(p), seed) }; };
const near = (week: PlannedDay[]) => week.forEach((d) => {
  const t = dayMacros(d);
  expect(Math.abs(t.kcal - d.target.kcal) / d.target.kcal).toBeLessThan(0.07);
  expect(t.protein / d.target.protein).toBeGreaterThan(0.85);
});

describe('prices', () => {
  it('every ingredient, dish and side has one', () => {
    for (const i of ITEMS.filter((x) => x.id !== 'skip')) expect(PRICE[i.id], i.id).toBeGreaterThan(0);
    for (const f of FOODS) expect(sidePrice(f.id), f.id).toBeGreaterThan(0);
    for (const r of FITNESS_RECIPES) { expect(recipePrice(r), r.id).toBeGreaterThan(0.02); expect(recipePrice(r), r.id).toBeLessThan(20); }
  });
});

describe('a plan on a budget', () => {
  for (const repeat of ['same', 'few', 'daily'] as const) for (const budget of [100, 200, 300] as const) {
    it(`$${budget}, ${repeat}`, () => {
      const { week } = make({ budget, repeat });
      expect(monthPrice(week)).toBeLessThanOrEqual(budget * 1.05);
      near(week);
      expect(dayGroups(week)).toHaveLength({ same: 1, few: 2, daily: 7 }[repeat]);
    });
  }
  it('holds for a bigger eater and for other diets', () => {
    for (const x of [{ goal: 'gain', weightKg: 85, trainDays: 5 }, { diet: 'vegetarian' }, { avoid: ['dairy', 'gluten'] }, { mealsPerDay: 5 }] satisfies Partial<Profile>[]) {
      const { week } = make({ ...x, budget: 100, repeat: 'same' });
      expect(monthPrice(week), JSON.stringify(x)).toBeLessThanOrEqual(110);
      near(week);
    }
  });
  it('a plan without these answers still varies every day', () => {
    const { week } = make({});
    expect(dayGroups(week)).toHaveLength(7);
  });
});

describe('a plan that repeats', () => {
  let p: Profile; let week: PlannedDay[];
  beforeAll(() => { ({ p, week } = make({ repeat: 'same' })); });
  it('a swapped meal changes on every day', () => {
    const lunch = week[0].meals.find((m) => m.slot === 'lunch')!.recipeId;
    const other = FITNESS_RECIPES.find((r) => r.id === 'af-chicken-rice' && r.id !== lunch) ?? recipeById('af-koshari')!;
    const next = putDay(p, week, fitAll([other], p, week[0], 'lunch', NONE)[0].day, NONE);
    expect(next.every((d) => d.meals.find((m) => m.slot === 'lunch')!.recipeId === other.id)).toBe(true);
    expect(dayGroups(next)).toHaveLength(1);
    near(next);
  });
  it('a new food rule keeps the days alike', () => {
    const q: Profile = { ...p, avoid: ['egg', 'dairy'] };
    const { week: next } = adaptWeek(q, week, 3, NONE);
    expect(dayGroups(next)).toHaveLength(1);
  });
  it('two days in turn: a swap leaves the other day alone', () => {
    const two = make({ repeat: 'few' });
    const next = putDay(two.p, two.week, fitAll([recipeById('af-koshari')!], two.p, two.week[0], 'lunch', NONE)[0].day, NONE);
    expect(next[1]).toBe(two.week[1]);
    expect(next[2].meals.find((m) => m.slot === 'lunch')!.recipeId).toBe('af-koshari');
  });
});
