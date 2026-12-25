import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { expect, it } from 'vitest';
import { layoutPlan, PARTS } from '../src/coach/pdf/document';
import { A4, type Fonts, type Op, type TextOp } from '../src/coach/pdf/page';
import { planWeek } from '../src/coach/meals';
import type { CoachState } from '../src/coach/store';
import { computeTargets } from '../src/coach/targets';
import { planTraining } from '../src/coach/training';
import type { Profile } from '../src/coach/types';

const file = (n: string) => new Uint8Array(readFileSync(new URL(`../src/coach/pdf/fonts/${n}`, import.meta.url)));
export const FILES = {
  ar: { regular: file('plex-ar-Regular.ttf'), bold: file('plex-ar-SemiBold.ttf') },
  en: { regular: file('inter-400.woff'), bold: file('inter-600.woff') },
};
const open = (f: { regular: Uint8Array; bold: Uint8Array }): Fonts => ({ regular: fontkit.create(f.regular), bold: fontkit.create(f.bold) });
export const FONTS = { ar: open(FILES.ar), en: open(FILES.en) };

const base: Profile = {
  sex: 'male', age: 24, heightCm: 176, weightKg: 82, goal: 'lose', pace: 'standard', lifestyle: 'mixed', trainDays: 4, minutes: 60,
  place: 'gym', level: 'intermediate', limits: [], diet: 'all', avoid: [], carbs: 'balanced', mealsPerDay: 4, maxMinutes: 0, batch: false,
};
const CASES: Record<string, Partial<Profile>> = {
  usual: {}, 'five meals, six long sessions': { mealsPerDay: 5, trainDays: 6, minutes: 75, goal: 'gain', bulk: 'clean', weightKg: 100, level: 'advanced' },
  'three meals, no training': { mealsPerDay: 3, trainDays: 0, goal: 'maintain' }, 'vegan, two days, cooks once': { diet: 'vegan', trainDays: 2, batch: true },
  'ramadan at home': { ramadan: true, place: 'home', trainDays: 5, avoid: ['dairy', 'gluten'] }, 'low carb': { carbs: 'low', trainDays: 3, place: 'dumbbells', mealsPerDay: 5, split: 'bro' },
  'arnold split, long sessions': { split: 'arnold', trainDays: 6, minutes: 75, level: 'advanced' }, 'upper and lower at home': { split: 'upperlower', place: 'home', trainDays: 5, minutes: 75 },
};
export function plan(p: Partial<Profile>, seed: number): CoachState {
  const profile = { ...base, ...p };
  return {
    profile, seed, week: planWeek(profile, computeTargets(profile), seed), training: planTraining(profile, seed), blockStart: '2026-12-20',
    disliked: [], eaten: {}, water: {}, workouts: [], weights: [], bought: [], people: 1,
  };
}

/** The ink box of a line, a little smaller than its line height. */
const box = (t: TextOp) => ({ l: t.x, r: t.x + t.width, t: t.y - t.size * 0.72, b: t.y + t.size * 0.2 });
export function problems(ops: Op[]): string[] {
  const out: string[] = [];
  const texts = ops.filter((o): o is TextOp => o.kind === 'text');
  const boxes = texts.map(box);
  const pictures = ops.filter((o) => o.kind === 'image');
  boxes.forEach((a, i) => {
    if (a.l < 39 || a.r > A4.w - 39 || a.t < 36 || a.b > A4.h - 20) out.push(`outside the margins: ${texts[i].text}`);
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      if (a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5) out.push(`"${texts[i].text}" touches "${texts[j].text}"`);
    }
    for (const o of pictures) if (a.l < o.x + o.w && o.x < a.r && a.t < o.y + o.h && o.y < a.b) out.push(`on a photo: ${texts[i].text}`);
  });
  for (const o of ops) if (o.kind !== 'text' && (o.x < 39.9 || o.x + o.w > A4.w - 39.9 || o.y < 40 || o.y + o.h > A4.h - 40)) out.push(`${o.kind} outside the margins`);
  return out;
}

/** One language per test file, so the two run side by side. */
export function checkLayouts(lang: 'ar' | 'en') {
  for (const [name, p] of Object.entries(CASES)) {
    it(`${name}, ${lang}: nothing overlaps, leaves the margins or is cut`, () => {
      for (const seed of [1, 2, 3]) {
        const { pages, cut } = layoutPlan(plan(p, seed), FONTS[lang], { ar: lang === 'ar', parts: [...PARTS], date: new Date(2026, 11, 24) });
        expect(pages.flatMap((ops, i) => problems(ops).map((x) => `page ${i + 1}: ${x}`))).toEqual([]);
        expect(cut).toEqual([]);
      }
    }, 60_000);
  }
}
