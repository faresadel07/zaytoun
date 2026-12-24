import { expect } from 'vitest';
import { layoutRecipe, type RecipeSheet } from '../src/coach/pdf/recipe';
import type { TextOp } from '../src/coach/pdf/page';
import { FONTS, problems } from './pdf-cases';

const letters = (list: string[]) => list.join('').replace(/\s+/g, '').length;

/** Every line of the recipe is written, with real letters, inside the margins and off the photo. */
export function checkSheets(list: RecipeSheet[], lang: 'ar' | 'en') {
  const wrong: string[] = [];
  for (const r of list) {
    const { pages, cut } = layoutRecipe(r, FONTS[lang], lang === 'ar');
    const texts = pages.flat().filter((o): o is TextOp => o.kind === 'text');
    if (!r.ingredients.length || !r.steps.length) wrong.push(`${r.title}: nothing to cook`);
    if (letters(texts.map((o) => o.text)) < letters([r.title, ...r.ingredients, ...r.steps])) wrong.push(`${r.title}: text is missing`);
    if (cut.length) wrong.push(`${r.title}: cut ${cut[0]}`);
    const bare = texts.find((o) => o.glyphs.some((g) => g.glyph.id === 0));
    if (bare) wrong.push(`${r.title}: no letter for "${bare.text}"`);
    pages.forEach((ops, i) => problems(ops).slice(0, 1).forEach((x) => wrong.push(`${r.title}, page ${i + 1}: ${x}`)));
    if (pages.length > 4) wrong.push(`${r.title}: ${pages.length} pages`);
  }
  expect(list.length).toBeGreaterThan(100);
  expect(wrong).toEqual([]);
}
export const nutrition = { calories: 512, protein: 34, carbs: 41.5, fat: 12, estimated: true };
