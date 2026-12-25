import { afterEach, expect, it, vi } from 'vitest';
import { liveRecipe, suitable } from '../src/api/live';

const meal = (id: string, title: string, ingredients: string[], more = {}) => ({
  idMeal: id, strMeal: title, strMealThumb: 'https://www.themealdb.com/images/media/meals/x.jpg', strCategory: 'Chicken', strArea: 'Indian', strInstructions: 'Step 1\nCook it.',
  ...Object.fromEntries(ingredients.map((x, i) => [`strIngredient${i + 1}`, x])), ...more,
});
const MEALS = [
  meal('1', 'Chicken rice', ['Chicken', 'Rice']), meal('2', 'Creamy chicken', ['Chicken', 'Cream']), meal('3', 'Pork chops', ['Pork']),
  meal('4', 'Stew', ['Beef'], { strInstructions: 'Pour in the red wine.' }), meal('5', 'Lentil soup', ['Lentils']), meal('6', 'Cake', ['Sugar'], { strCategory: 'Dessert' }),
  meal('7', 'Toad', ['Sausages']),
];
const ids = (p: Parameters<typeof suitable>[1]) => suitable(MEALS, p, new Map()).fits.map((r) => r.id);
afterEach(() => vi.unstubAllGlobals());

it('keeps only halal meals that fit the diet, allergies and dislikes', () => {
  expect(ids({ diet: 'all', avoid: [] })).toEqual(['mdb-1', 'mdb-2', 'mdb-5']);
  expect(ids({ diet: 'all', avoid: ['dairy'] })).toEqual(['mdb-1', 'mdb-5']);
  expect(ids({ diet: 'vegan', avoid: [] })).toEqual(['mdb-5']);
  expect(ids({ diet: 'all', avoid: [], without: ['chicken'] })).toEqual(['mdb-5']);
  expect(suitable(MEALS, { diet: 'all', avoid: [] }, new Map()).seen).toBe(7);
});

it('opens a recipe our copy does not have, and never one that is not halal', async () => {
  const answer = (m: object | null) => vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => ({ meals: m && [m] }) }));
  answer(MEALS[0]);
  const r = await liveRecipe('mdb-1');
  expect(r?.steps).toEqual(['Cook it.']);
  expect(r?.sourceUrl).toBe('https://www.themealdb.com/meal/1');
  answer(MEALS[2]); expect(await liveRecipe('mdb-3')).toBeNull();
  answer(null); expect(await liveRecipe('mdb-9')).toBeNull();
  expect(await liveRecipe('mdb-../x')).toBeNull();
});
