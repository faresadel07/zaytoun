import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { EXAMPLE, exampleDay, nowIn, TALL } from '../src/components/home/day';
import { FITNESS_RECIPES } from '../src/data/fitness-recipes';

test('the example day shows the real numbers of its recipes', () => {
  for (const m of EXAMPLE) {
    const r = FITNESS_RECIPES.find((x) => x.id === m.id);
    expect(r, m.id).toBeDefined();
    expect([m.kcal, m.protein, m.image]).toEqual([r!.calories, Math.round(r!.protein), r!.image]);
  }
});
test('every tall photo and its wide pair exist', () => {
  for (const [from, to] of Object.entries(TALL)) for (const f of [from, `${to}.webp`, ...(to ? [`${to}-wide.webp`] : [])]) expect(existsSync(`public${f}`), f).toBe(true);
  for (const p of exampleDay(true)) expect(TALL[p.image], p.image).toBeDefined();
});
test('the day opens on what comes now', () => {
  expect([0, 7, 12, 17, 21].map((h) => nowIn(h, 4))).toEqual([3, 0, 1, 2, 3]);
  expect(nowIn(9, 1)).toBe(0);
});
