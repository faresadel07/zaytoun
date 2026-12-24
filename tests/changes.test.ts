import { describe, expect, it } from 'vitest';
import { allowed, analyse, dietOf, mentions, UNWANTED } from '../src/coach/diet';
import { accuracy, adaptWeek, choicesLeft, mealMacros, planWeek, recipeById, repairDay } from '../src/coach/meals';
import { OUTSIDE, extraMacros, validExtra } from '../src/coach/outside';
import { computeTargets } from '../src/coach/targets';
import { ZERO, type Allergen, type Macros, type Profile, type Slot } from '../src/coach/types';

const base: Profile = {
  sex: 'male', age: 24, heightCm: 176, weightKg: 82, goal: 'lose', pace: 'standard', lifestyle: 'mixed', trainDays: 4, minutes: 60,
  place: 'gym', level: 'beginner', limits: [], diet: 'all', avoid: [], carbs: 'balanced', mealsPerDay: 4, maxMinutes: 0, batch: false,
};
const none = new Set<string>();
const sum = (list: Macros[]) => list.reduce((a, m) => ({ kcal: a.kcal + m.kcal, protein: a.protein + m.protein, carbs: a.carbs + m.carbs, fat: a.fat + m.fat }), ZERO);

describe('food rules changed after the plan was made', () => {
  const rules: Partial<Profile>[] = [
    ...(['dairy', 'gluten', 'nuts', 'egg', 'fish'] as Allergen[]).map((a) => ({ avoid: [a] })), ...UNWANTED.map((w) => ({ without: [w] })),
    { avoid: ['dairy', 'gluten', 'nuts'], without: ['spicy', 'redmeat'] },
  ];
  for (const rule of rules) it(`${[...(rule.avoid ?? []), ...(rule.without ?? [])].join(', ')}: replaces only the meals that break the rule`, () => {
    const week = planWeek(base, computeTargets(base), 11);
    const p = { ...base, ...rule };
    const next = adaptWeek(p, week, 5, none).week;
    next.forEach((d, i) => {
      expect(d.meals.map((m) => m.slot).sort()).toEqual(week[i].meals.map((m) => m.slot).sort());
      d.meals.forEach((m) => {
        const r = recipeById(m.recipeId)!;
        expect(allowed(dietOf(r), p), r.title).toBe(true);
        const before = week[i].meals.find((x) => x.slot === m.slot)!;
        if (allowed(dietOf(recipeById(before.recipeId)!), p)) expect(m.recipeId).toBe(before.recipeId);
      });
      expect(accuracy(d), `day ${i}`).toBeGreaterThanOrEqual(90);
    });
  });
  it('leaves the week alone when nothing breaks a rule', () => {
    const p = { ...base, avoid: ['egg' as const] };
    const week = planWeek(p, computeTargets(p), 3);
    const r = adaptWeek(p, week, 9, none);
    expect(r.changed).toBe(0);
    r.week.forEach((d, i) => expect(d).toBe(week[i]));
  });
  it('keeps leftovers in step with last night', () => {
    const p = { ...base, batch: true, without: ['chicken' as const] };
    const week = adaptWeek(p, planWeek({ ...base, batch: true }, computeTargets(base), 4), 2, none).week;
    for (let i = 1; i < 7; i++) expect(week[i].meals.find((m) => m.slot === 'lunch')!.recipeId).toBe(week[i - 1].meals.find((m) => m.slot === 'dinner')!.recipeId);
  });
  it('knows when too little is left', () => {
    expect(choicesLeft(base, none)).toBeGreaterThan(20);
    expect(choicesLeft({ ...base, diet: 'vegan', avoid: ['gluten', 'nuts'], without: ['legumes', 'soy', 'coconut', 'spicy', 'mushroom'] }, none)).toBeLessThan(4);
  });
  it('reads words, not letters', () => {
    const text = (s: string) => analyse('Dish', [s]).text;
    expect(mentions(text('green beans'), 'legumes')).toBe(false);
    expect(mentions(text('1 tsp vanilla bean paste'), 'legumes')).toBe(false);
    expect(mentions(text('2 cans black beans'), 'legumes')).toBe(true);
    expect(mentions(text('oyster mushrooms'), 'shellfish')).toBe(false);
    expect(mentions(text('1 lb turkey mince'), 'redmeat')).toBe(false);
    expect(mentions(text('2 tbsp tahini'), 'sesame')).toBe(true);
  });
});

describe('a day that did not go to plan', () => {
  const t = computeTargets(base);
  const eaten = (week: ReturnType<typeof planWeek>, w: number, slots: Slot[]) => sum(week[w].meals.filter((m) => slots.includes(m.slot)).map(mealMacros));
  it('fits the rest of the day around one thing eaten outside', () => {
    for (let seed = 1; seed <= 4; seed++) {
      const week = planWeek(base, t, seed);
      const had = sum([eaten(week, 1, ['breakfast']), extraMacros({ id: 'kunafa', n: 1 })]);
      const meals = repairDay(base, week[1], new Set(['breakfast']), new Set(), had, none);
      const total = sum([had, ...meals.filter((m) => m.slot !== 'breakfast').map(mealMacros)]);
      expect(Math.abs(total.kcal - week[1].target.kcal) / week[1].target.kcal, `seed ${seed}`).toBeLessThan(0.06);
      expect(meals.find((m) => m.slot === 'breakfast')).toBe(week[1].meals.find((m) => m.slot === 'breakfast'));
    }
  });
  it('spreads a skipped meal over the others', () => {
    const week = planWeek(base, t, 2);
    const meals = repairDay(base, week[2], new Set(), new Set(['breakfast']), ZERO, none);
    const total = sum(meals.filter((m) => m.slot !== 'breakfast').map(mealMacros));
    expect(total.kcal).toBeGreaterThan(week[2].target.kcal * 0.9);
    expect(meals.map((m) => m.slot)).toContain('breakfast');
  });
  it('never asks for less than small meals after a very big one', () => {
    const week = planWeek(base, t, 2);
    const meals = repairDay(base, week[2], new Set(), new Set(), { kcal: 4000, protein: 100, carbs: 400, fat: 200 }, none);
    expect(meals.filter((m) => !m.slot.startsWith('snack'))).toHaveLength(3);
    meals.forEach((m) => expect(m.portion).toBeGreaterThanOrEqual(0.5));
  });
  it('has believable values for food outside the plan', () => {
    for (const f of OUTSIDE) expect(Math.abs(f.protein * 4 + f.carbs * 4 + f.fat * 9 - f.kcal) / f.kcal, f.en).toBeLessThan(0.08);
    expect(new Set(OUTSIDE.map((f) => f.id)).size).toBe(OUTSIDE.length);
    expect(validExtra({ id: 'nothing', n: 1 })).toBe(false);
    expect(validExtra({ id: 'custom', n: 1, kcal: 300 })).toBe(true);
  });
});
