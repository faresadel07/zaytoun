import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dayMacros, planWeek, recipeById } from '../src/coach/meals';
import { validProfile } from '../src/coach/store';
import { computeTargets, dirtyBlock } from '../src/coach/targets';
import type { Bulk, Profile } from '../src/coach/types';

const base: Profile = {
  sex: 'male', age: 22, heightCm: 178, weightKg: 70, goal: 'gain', bulk: 'clean', pace: 'standard', lifestyle: 'mixed', trainDays: 4, minutes: 60,
  place: 'gym', level: 'beginner', limits: [], diet: 'all', avoid: [], carbs: 'balanced', mealsPerDay: 4, maxMinutes: 0, batch: false,
};
const make = (p: Partial<Profile>): Profile => ({ ...base, ...p });
const KINDS: Bulk[] = ['lean', 'clean', 'dirty'];

describe('bulk targets', () => {
  it('stay inside the published ranges for every body', () => {
    for (const sex of ['male', 'female'] as const) for (const heightCm of [150, 165, 180, 198]) for (const bmi of [17, 19, 22, 26, 29.5])
      for (const lifestyle of ['seated', 'mixed', 'active'] as const) for (const trainDays of [2, 4, 6] as const) for (const level of ['beginner', 'intermediate', 'advanced'] as const) {
        const weightKg = Math.round(bmi * (heightCm / 100) ** 2);
        const of = (bulk: Bulk) => computeTargets(make({ sex, heightCm, weightKg, lifestyle, trainDays, level, bulk }));
        const [lean, clean, dirty] = KINDS.map(of);
        const where = JSON.stringify({ sex, heightCm, weightKg, lifestyle, trainDays, level });
        expect(lean.average.kcal, where).toBeGreaterThan(lean.tdee);
        expect(clean.average.kcal, where).toBeGreaterThan(lean.average.kcal);
        expect(dirty.average.kcal, where).toBeGreaterThan(clean.average.kcal);
        // Helms 2023: 5 to 20% over maintenance, and no more than 0.5% of body weight a week.
        for (const t of [lean, clean]) {
          expect(t.average.kcal / t.tdee, where).toBeLessThanOrEqual(1.2);
          expect(t.weeklyChangeKg / weightKg, where).toBeLessThanOrEqual(0.0052);
        }
        expect(dirty.average.kcal - dirty.tdee, where).toBeLessThanOrEqual(951);
        expect(dirty.weeklyChangeKg / weightKg, where).toBeLessThanOrEqual(0.0102);
        for (const t of [lean, clean, dirty]) {
          // Morton 2018 and Iraki 2019: 1.6 to 2.2 g/kg. Iraki 2019: fat at 20 to 35% of energy, carbohydrate from 3 g/kg.
          expect(t.average.protein / weightKg, where).toBeGreaterThanOrEqual(1.6);
          expect(t.average.protein / weightKg, where).toBeLessThanOrEqual(2.2);
          expect((t.average.fat * 9) / t.average.kcal, where).toBeGreaterThan(0.2);
          expect((t.average.fat * 9) / t.average.kcal, where).toBeLessThan(0.35);
          if (bmi <= 26) expect(t.average.carbs / weightKg, where).toBeGreaterThan(2.9);
          expect(Math.abs(t.average.protein * 4 + t.average.carbs * 4 + t.average.fat * 9 - t.average.kcal), where).toBeLessThan(12);
        }
      }
  });
  it('gain slower with more experience', () => {
    for (const bulk of KINDS) {
      const [a, b, c] = (['beginner', 'intermediate', 'advanced'] as const).map((level) => computeTargets(make({ bulk, level })).average.kcal);
      expect(a).toBeGreaterThan(b); expect(b).toBeGreaterThan(c);
    }
  });
  it('does not plan a dirty bulk where it does harm', () => {
    for (const p of [{ age: 16 }, { trainDays: 0 as const }, { weightKg: 100 }, { bodyFat: 28 }, { age: 67 }]) {
      const t = computeTargets(make({ ...p, bulk: 'dirty' }));
      expect(t.bulk).toBe('clean'); expect(t.notices).toContain('slower');
    }
    expect(computeTargets(make({ bulk: 'dirty', mealsPerDay: 3 })).notices).toContain('fewmeals');
    expect(dirtyBlock(base)).toBeNull();
    expect(dirtyBlock(make({ weightKg: 100, bodyFat: 14 }))).toBeNull();
  });
  it('leaves other goals and older plans as they were', () => {
    expect(computeTargets(make({ goal: 'lose', bulk: 'dirty' }))).toEqual(computeTargets(make({ goal: 'lose', bulk: undefined })));
    const old = computeTargets(make({ bulk: undefined }));
    expect(Math.abs(old.average.kcal - old.tdee * 1.1)).toBeLessThan(1);
    expect(validProfile(make({ bulk: undefined }))).toBe(true);
    expect(validProfile({ ...base, bulk: 'other' })).toBe(false);
  });
});

describe('bulk meals', () => {
  it.each([['thin beginner', {}], ['woman', { sex: 'female', heightCm: 163, weightKg: 52, level: 'intermediate' }], ['tall and active', { heightCm: 192, weightKg: 84, lifestyle: 'active', trainDays: 6, mealsPerDay: 5 }],
    ['vegetarian', { diet: 'vegetarian' }], ['vegan', { diet: 'vegan' }], ['no dairy or gluten', { avoid: ['dairy', 'gluten'] }], ['three quick meals', { mealsPerDay: 3, maxMinutes: 20 }], ['low carb', { carbs: 'low' }]] as [string, Partial<Profile>][])('hit the target for a %s', (name, over) => {
    for (const bulk of KINDS) {
      const p = make({ ...over, bulk }); const t = computeTargets(p); const week = planWeek(p, t, 7);
      let protein = 0;
      for (const d of week) {
        const m = dayMacros(d);
        expect(Math.abs(m.kcal - d.target.kcal) / d.target.kcal, `${bulk} ${d.weekday} ${m.kcal} of ${d.target.kcal}`).toBeLessThan(0.1);
        protein += m.protein / d.target.protein / 7;
      }
      if (process.env.SHOW) writeFileSync(process.env.SHOW, `${name} | ${bulk} | burn ${t.tdee} eat ${t.average.kcal} (+${t.average.kcal - t.tdee}) ${t.weeklyChangeKg} kg/wk ${((t.weeklyChangeKg / p.weightKg) * 100).toFixed(2)}% | P${t.average.protein} C${t.average.carbs} F${t.average.fat} | protein hit ${protein.toFixed(2)} | kcal off ${week.map((d) => Math.round(dayMacros(d).kcal - d.target.kcal)).join(',')} | portions ${week[0].meals.map((m) => `${m.portion}x${recipeById(m.recipeId)!.title.slice(0, 22)}`).join('; ')}\n`, { flag: 'a' });
      expect(protein, `${bulk} protein`).toBeGreaterThan(0.93);
    }
  }, 30_000);
});
