import { describe, expect, it } from 'vitest';
import { KIND_BY_ID, KINDS, SHORTS, searchesFor } from '../src/data/shorts';
import { arrange } from '../src/lib/shorts-memory';
import { searchRecipes } from '../src/api';

const none = { saved: [], seen: [], taste: {} };

describe('short videos', () => {
  it('has clean data', () => {
    expect(new Set(SHORTS.map((s) => s.id)).size).toBe(SHORTS.length);
    for (const s of SHORTS) {
      expect(s.id).toMatch(/^[\w-]{11}$/);
      expect(KIND_BY_ID.has(s.kind)).toBe(true);
      expect(s.channel).toBeTruthy();
      expect(s.title).not.toMatch(/#\w|\p{Extended_Pictographic}|\u2014/u);
    }
    for (const k of KINDS) expect(SHORTS.some((s) => s.kind === k.id), k.id).toBe(true);
  });

  it('mixes the kinds and shows new clips first', () => {
    const seen = SHORTS.filter((s) => s.kind !== 'tasting').slice(0, 50).map((s) => s.id);
    const list = arrange('', Math.random, { ...none, seen });
    expect(new Set(list).size).toBe(list.length);
    expect(list.slice(-50).every((s) => seen.includes(s.id))).toBe(true);
    const start = list.slice(0, 1000);
    expect(start.filter((s, i) => i > 0 && s.kind === start[i - 1].kind)).toEqual([]);
  });

  it('brings a loved kind earlier', () => {
    const early = (taste: Record<string, number>) => arrange('', Math.random, { ...none, taste }).slice(0, 200).filter((s) => s.kind === 'pasta').length;
    expect(early({ pasta: 12 })).toBeGreaterThan(early({ pasta: -4 }));
  });

  it('finds recipes for every kind that has a cooking button', async () => {
    for (const k of KINDS) if (k.query) expect((await searchRecipes({ query: k.query, number: 1 })).total, k.id).toBeGreaterThan(0);
    const shakshuka = SHORTS.find((s) => s.title === 'Shakshuka');
    expect(shakshuka && searchesFor(shakshuka)[0]).toBe('shakshuka');
  });
});
