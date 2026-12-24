import { describe, expect, it } from 'vitest';
import { allowed, dietOf } from '../src/coach/diet';
import { EXERCISE_BY_ID } from '../src/coach/exercises';
import { accuracy, alternatives, dayMacros, planWeek, recipeById } from '../src/coach/meals';
import { isoDay, learn } from '../src/coach/progress';
import { shoppingList } from '../src/coach/shopping';
import { parseState, validProfile } from '../src/coach/store';
import { bmrOf, computeTargets, energyFloor } from '../src/coach/targets';
import { SPLITS, splitOf, splitWeek } from '../src/coach/splits';
import { nextLoad, planTraining } from '../src/coach/training';
import type { Profile } from '../src/coach/types';

const base: Profile = {
  sex: 'male', age: 24, heightCm: 176, weightKg: 82, goal: 'lose', pace: 'standard', lifestyle: 'mixed', trainDays: 4, minutes: 60,
  place: 'gym', level: 'beginner', limits: [], diet: 'all', avoid: [], carbs: 'balanced', mealsPerDay: 4, maxMinutes: 0, batch: false,
};
const make = (p: Partial<Profile>): Profile => ({ ...base, ...p });
const PROFILES: Record<string, Profile> = {
  'lose weight': base,
  maintain: make({ goal: 'maintain' }),
  'gain weight': make({ goal: 'gain', weightKg: 68, level: 'intermediate' }),
  'large gain': make({ goal: 'gain', pace: 'fast', weightKg: 100, heightCm: 192, trainDays: 6, minutes: 75, lifestyle: 'active' }),
  'small woman losing': make({ sex: 'female', weightKg: 58, heightCm: 160, trainDays: 3 }),
  vegetarian: make({ diet: 'vegetarian' }),
  vegan: make({ diet: 'vegan', goal: 'maintain' }),
  'low carb': make({ carbs: 'low' }),
  'no dairy or gluten': make({ avoid: ['dairy', 'gluten'] }),
  'three quick meals': make({ mealsPerDay: 3, maxMinutes: 20 }),
  ramadan: make({ ramadan: true }),
  'cooks for two days': make({ batch: true }),
  'no training': make({ trainDays: 0, goal: 'maintain' }),
};

describe('targets', () => {
  it('uses Mifflin-St Jeor when body fat is unknown', () => {
    expect(bmrOf(base)).toBeCloseTo(10 * 82 + 6.25 * 176 - 5 * 24 + 5, 0);
  });
  it('macros add up to the energy target', () => {
    for (const [name, p] of Object.entries(PROFILES)) {
      const { average: a } = computeTargets(p);
      expect(Math.abs(a.protein * 4 + a.carbs * 4 + a.fat * 9 - a.kcal) / a.kcal, name).toBeLessThan(0.02);
    }
  });
  it('training and rest days average out to the week', () => {
    const t = computeTargets(base);
    expect((t.trainingDay.kcal * 4 + t.restDay.kcal * 3) / 7).toBeCloseTo(t.average.kcal, -1);
  });
  it('never puts a minor or an underweight person on a deficit', () => {
    expect(computeTargets(make({ age: 16 })).goal).toBe('maintain');
    expect(computeTargets(make({ weightKg: 52 })).goal).toBe('maintain');
  });
  it('never goes under the energy floor', () => {
    const p = make({ sex: 'female', weightKg: 48, heightCm: 158, age: 60, lifestyle: 'seated', trainDays: 0, pace: 'fast' });
    const t = computeTargets(p);
    expect(Math.min(t.average.kcal, t.restDay.kcal)).toBeGreaterThanOrEqual(energyFloor(p) - 1);
  });
});

describe('weekly meals', () => {
  for (const [name, p] of Object.entries(PROFILES)) {
    it(name, () => {
      const week = planWeek(p, computeTargets(p), 7);
      expect(week).toHaveLength(7);
      for (const day of week) {
        expect(day.meals).toHaveLength(p.mealsPerDay);
        expect(Math.abs(dayMacros(day).kcal - day.target.kcal) / day.target.kcal).toBeLessThan(0.1);
        for (const m of day.meals) expect(allowed(dietOf(recipeById(m.recipeId)!), p)).toBe(true);
      }
    });
  }
  it('same seed gives the same week, another seed gives another', () => {
    const t = computeTargets(base); const ids = (seed: number) => planWeek(base, t, seed).flatMap((d) => d.meals.map((m) => m.recipeId)).join();
    expect(ids(3)).toBe(ids(3));
    expect(ids(3)).not.toBe(ids(4));
  });
  it('never offers a disliked recipe', () => {
    const t = computeTargets(base); const first = planWeek(base, t, 1)[0].meals[0].recipeId; const no = new Set([first]);
    const week = planWeek(base, t, 1, no);
    expect(week.flatMap((d) => d.meals.map((m) => m.recipeId))).not.toContain(first);
    expect(alternatives(base, week, 0, 'lunch', no).map((a) => a.recipe.id)).not.toContain(first);
  });
  it('a swap keeps the day close to its target', () => {
    const week = planWeek(base, computeTargets(base), 5); const options = alternatives(base, week, 2, 'dinner', new Set());
    expect(options.length).toBeGreaterThan(2);
    expect(accuracy(options[0].day)).toBeGreaterThan(0.85);
  });
});

describe('training', () => {
  it('respects injuries, and gives one session per training day', () => {
    for (const place of ['gym', 'dumbbells', 'home'] as const) for (const limit of ['knee', 'back', 'shoulder'] as const) for (const trainDays of [2, 3, 4, 5, 6] as const) {
      const { sessions } = planTraining(make({ place, limits: [limit], trainDays }), 2);
      expect(sessions).toHaveLength(trainDays);
      for (const s of sessions) {
        expect(s.items.length).toBeGreaterThanOrEqual(3);
        for (const i of s.items) expect(EXERCISE_BY_ID.get(i.id)!.avoid).not.toContain(limit);
        expect(new Set(s.items.map((i) => i.id)).size).toBe(s.items.length);
      }
    }
  });
  it.each(SPLITS)('the %s system gives full, safe sessions for every number of days, place, level and time', (split) => {
    for (const place of ['gym', 'dumbbells', 'home'] as const) for (const trainDays of [2, 3, 4, 5, 6] as const)
      for (const level of ['beginner', 'advanced'] as const) for (const minutes of [30, 45, 60, 75] as const) for (const limits of [[], ['knee'], ['back'], ['shoulder'], ['knee', 'back', 'shoulder']] as const) {
        const p = make({ split, place, trainDays, level, minutes, limits: [...limits] });
        const where = JSON.stringify({ split, place, trainDays, level, minutes, limits });
        const { sessions, volume } = planTraining(p, 3);
        expect(sessions.map((s) => s.name), where).toEqual(splitWeek(p).map((x) => x.name));
        expect(sessions, where).toHaveLength(trainDays);
        for (const s of sessions) {
          expect(s.items.length, `${where} ${s.name[0]}`).toBeGreaterThanOrEqual(3);
          expect(s.minutes, `${where} ${s.name[0]}`).toBeLessThanOrEqual(minutes + 5);
          expect(new Set(s.items.map((i) => i.id)).size).toBe(s.items.length);
          for (const i of s.items) expect(EXERCISE_BY_ID.get(i.id)!.avoid.some((a) => p.limits.includes(a))).toBe(false);
        }
        for (const m of ['chest', 'back', 'shoulders', 'glutes', 'hamstrings'] as const) expect(volume[m], `${where} ${m}`).toBeGreaterThan(0);
      }
  }, 30_000);
  it('a system that does not fit falls back to ours', () => {
    expect(splitOf(make({ split: 'ppl', trainDays: 2 }))).toBe('auto');
    expect(splitOf(make({ split: 'bro', place: 'home', trainDays: 5 }))).toBe('auto');
    expect(splitOf(make({ split: 'ppl', trainDays: 3 }))).toBe('ppl');
    expect(splitWeek(make({ split: 'ppl', trainDays: 6 })).map((x) => x.short[0])).toEqual(['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs']);
    expect(validProfile({ ...base, split: 'ppl' })).toBe(true);
    expect(validProfile({ ...base, split: 'other' })).toBe(false);
  });
  it('fits the time chosen', () => {
    for (const minutes of [30, 45, 60, 75] as const) for (const s of planTraining(make({ minutes }), 1).sessions) expect(s.minutes).toBeLessThanOrEqual(minutes + 5);
  });
  it('adds weight only when every set reaches the top of the range', () => {
    const item = planTraining(base, 1).sessions[0].items[0]; const set = (reps: number) => ({ kg: 50, reps });
    expect(nextLoad(item, [set(item.high), set(item.high), set(item.high)])!.kind).toBe('up');
    expect(nextLoad(item, [set(item.high), set(item.low)])!.kind).toBe('hold');
    expect(nextLoad(item, [set(1)])!.kind).toBe('down');
    expect(nextLoad(item, [])).toBeNull();
  });
});

describe('learning from the scale', () => {
  const weights = (n: number, perDay: number) => Array.from({ length: n }, (_, i) => ({ date: isoDay(new Date(2026, 0, 1 + i)), kg: 80 + i * perDay }));
  it('waits for enough data', () => expect(learn(weights(9, 0), 2200, 2500)).toBeNull());
  it('stable weight means intake equals expenditure', () => expect(learn(weights(28, 0), 2200, 2500)!.tdee).toBeCloseTo(2200, -1));
  it('losing weight means spending more than eaten', () => expect(learn(weights(28, -0.05), 2200, 2500)!.tdee).toBeCloseTo(2200 + 0.05 * 7700, -1));
  it('ignores impossible results', () => expect(learn(weights(28, -1), 2200, 2500)!.tdee).toBeLessThanOrEqual(2500 * 1.25));
});

describe('shopping list', () => {
  it('grows with the number of people and lists each item once', () => {
    const week = planWeek(base, computeTargets(base), 2);
    const lines = (n: number) => shoppingList(week, n).aisles.flatMap((a) => a.lines);
    expect(new Set(lines(1).map((l) => l.item.id)).size).toBe(lines(1).length);
    const total = (n: number) => lines(n).reduce((s, l) => s + l.grams, 0);
    expect(total(2) / total(1)).toBeCloseTo(2, 1);
  });
});

describe('saved data', () => {
  const t = computeTargets(base);
  const saved = { profile: base, week: planWeek(base, t, 1), training: planTraining(base, 1), seed: 1 };
  it('rejects damaged data', () => {
    for (const raw of [null, '', '{', '[]', '{"profile":{}}', JSON.stringify({ ...saved, week: [] })]) expect(parseState(raw)).toBeNull();
    expect(validProfile({ ...base, weightKg: 'x' })).toBe(false);
    expect(validProfile({ ...base, weightKg: 9000 })).toBe(false);
  });
  it('fills missing parts', () => expect(parseState(JSON.stringify(saved))).toMatchObject({ people: 1, weights: [], workouts: [] }));
  it('rebuilds the week when a recipe no longer exists', () => {
    const broken = structuredClone(saved); broken.week[0].meals[0].recipeId = 'fr-gone';
    expect(parseState(JSON.stringify(broken))!.week[0].meals.every((m) => recipeById(m.recipeId))).toBe(true);
  });
});
