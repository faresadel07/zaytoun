import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../src/coach/exercises';
import { STEPS } from '../src/coach/steps';

describe('every exercise explains itself', () => {
  it('has the same steps in both languages and no leftovers', () => {
    expect(Object.keys(STEPS).sort()).toEqual(EXERCISES.map((e) => e.id).sort());
    for (const [en, ar] of Object.values(STEPS)) {
      expect(en.length).toBeGreaterThanOrEqual(3);
      expect(ar).toHaveLength(en.length);
      for (const s of en) expect(s).not.toMatch(/[\u0600-\u06ff\u2014]/);
      for (const s of ar) expect(s).not.toMatch(/[A-Za-z\u2014]/);
    }
  });
});
