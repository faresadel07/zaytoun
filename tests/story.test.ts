import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Profile } from '../src/coach/types';

const base: Profile = { sex: 'male', age: 22, heightCm: 172, weightKg: 82, goal: 'lose', pace: 'standard', lifestyle: 'mixed', trainDays: 4, minutes: 60, place: 'gym', level: 'intermediate', limits: ['back'], diet: 'all', avoid: ['nuts'], carbs: 'balanced', mealsPerDay: 4, maxMinutes: 0, batch: false };

describe('the story of a plan', () => {
  let m: { story: typeof import('../src/coach/story'); store: typeof import('../src/coach/store') };
  beforeAll(async () => {
    const box = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => box.set(k, v), removeItem: (k: string) => box.delete(k) });
    m = { store: await import('../src/coach/store'), story: await import('../src/coach/story') };
  });
  const make = (p: Partial<Profile>) => {
    m.store.createPlan({ ...base, ...p }, '2026-12-24');
    return m.store.parseState(localStorage.getItem('zaytoun:coach:v1'))!;
  };
  it('tells the numbers of the plan itself', () => {
    const s = make({});
    const t = m.store.targetsOf(s);
    const text = m.story.planStory(s, false).flatMap((x) => x.lines).join('\n');
    expect(text).toContain(`${t.average.kcal} kcal, ${t.average.protein} g protein`);
    expect(text).toContain('28 meals');
    expect(text).toMatch(/Left out \d+ that load your lower back/);
    expect(text).toMatch(/because of what you do not eat: Nuts/);
  });
  it('has nothing broken or empty in either language, for different people', () => {
    for (const p of [{}, { trainDays: 0, limits: [] }, { goal: 'gain', diet: 'vegan', avoid: [], place: 'home' }, { goal: 'maintain', avoid: ['dairy', 'gluten'], without: ['soy'] }] as Partial<Profile>[]) {
      const s = make(p);
      for (const ar of [true, false]) {
        const steps = m.story.planStory(s, ar);
        expect(steps.some((x) => x.id === 'training')).toBe(p.trainDays !== 0);
        for (const x of steps) for (const line of [x.title, ...x.lines]) {
          expect(line).not.toMatch(/undefined|NaN|null|Infinity|—/);
          if (ar) expect(line).not.toMatch(/[a-z]/i);
        }
      }
    }
  });
});
