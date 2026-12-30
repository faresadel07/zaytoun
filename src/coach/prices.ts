/**
 * What food costs, so a plan can be kept inside a monthly budget. US dollars per
 * kilogram of the item as it is written in ingredients.ts.
 *
 * WFP: median retail price in Jordan, August to November 2026, from the World
 * Food Programme price dataset (data.humdata.org, CC BY-IGO). OWN: our estimate,
 * set beside those. All of them are a guide, not a quote.
 */
import { FOOD_BY_ID, SALAD, SALAD_MIX, SIDE_ITEM } from './foods';
import { gramsToBuy, parseIngredient } from './ingredients';
import type { FitnessRecipe } from '../data/fitness-recipes';

const WFP: Record<string, number> = {
  egg: 1.82, rice: 2.02, bulgur: 1.36, pasta: 1.7, riceflour: 1.03, potato: 0.92, veal: 14.15, lamb: 16.9, milk: 1.42, drymilk: 6.98, halloumi: 8.21,
  sugar: 1.08, oliveoil: 13.4, oil: 2.35, lentils: 1.81, applefruit: 2.11, banana: 1.32, cucumber: 0.79, garlic: 4.6, onion: 0.72, orange: 1.9, spinach: 1.09, tomato: 0.53,
  // Dry in the dataset, cooked or drained in the recipes: about 2.3 times the weight.
  chickpeas: 1.25, fava: 0.95,
  // 170 g tins, of which about 120 g is fish.
  tuna: 14.7,
  // The dataset has mixed cuts at 2.98; recipes ask mostly for breast.
  chicken: 4.4,
};
const OWN: Record<string, number> = {
  brothchicken: 0.6, tomatopaste: 3, tomatosauce: 3, salsa: 6, tomatocan: 2.2, sundried: 16, cherrytomato: 2.5, garlicpowder: 14, onionpowder: 14, greenonion: 2, eggplant: 0.9, chilipowder: 12, blackpepper: 16,
  bellpepper: 1.8, chili: 2, soysauce: 6, hotsauce: 6, sauces: 7, mustard: 6, vinegar: 1.2, peanutbutter: 8, applesauce: 6, applejuice: 2, lemon: 1.4, sesameoil: 14, coconutmilk: 6, plantmilk: 3.5, buttermilk: 1.8,
  cottage: 7, creamcheese: 9, sourcream: 7, cream: 7, icecream: 7, parmesan: 24, feta: 8, labneh: 5.5, cheese: 11, yogurt: 2.6, eggwhite: 2.9, noodles: 4, whey: 38, butterbeans: 2.4, greenbeans: 2.2, hummus: 4,
  edamame: 8, beans: 2.4, beansprouts: 6, coconut: 8, squash: 1.2, zucchini: 1, sweetpotato: 1.6, gnocchi: 7, cornstarch: 3, shrimp: 17, salmon: 24, fish: 9, turkey: 9, chickensausage: 8, tofu: 10, soy: 7,
  popcorn: 3, ricecake: 14, cauliflower: 1.1, couscous: 3, quinoa: 9, barley: 2.5, granola: 10, oats: 3.4, breadcrumbs: 4, tortilla: 5, bread: 1.1, butter: 11, avocado: 6, radish: 1, kale: 3, lettuce: 1.2,
  cabbage: 0.8, broccoli: 3, carrot: 0.9, celery: 2, mushroom: 6, asparagus: 12, molokhia: 2.5, okra: 3.5, corn: 2.5, snowpeas: 2.5, leek: 3, frozenveg: 2.4, berries: 11, pear: 3, pineapplecut: 4, pineapple: 3,
  mango: 4, melon: 1, grapes: 2.5, stonefruit: 2.5, pomegranate: 2, dates: 5, raisins: 7, tahini: 6.5, nuts: 14, seeds: 11, honey: 12, cocoa: 14, baking: 7, olives: 5, gingerfresh: 5, freshherbs: 3, coffee: 16, spices: 12,
};
export const PRICE: Record<string, number> = { ...OWN, ...WFP };

const cache = new WeakMap<FitnessRecipe, { price: number; known: boolean }>();
function read(r: FitnessRecipe) {
  let found = cache.get(r);
  if (!found) {
    const sum = r.ingredients.reduce((n, line) => { const p = parseIngredient(line); return p ? n + (gramsToBuy(p) * PRICE[p.item.id]) / 1000 : n; }, 0) / Math.max(1, r.servings);
    // Some lists leave out an amount. Nothing is cheaper than its energy as rice and its protein as eggs and lentils.
    const least = r.calories * 0.0005 + r.protein * 0.01;
    found = { price: Math.max(sum, least), known: sum >= least * 0.8 };
    cache.set(r, found);
  }
  return found;
}
/** Dollars for one serving. */
export const recipePrice = (r: FitnessRecipe) => read(r).price;
/** False when the list says too little to price the dish, so a plan on a budget should not count on it. */
export const priceKnown = (r: FitnessRecipe) => r.id.startsWith('af-') || read(r).known;

const SALAD_PRICE = SALAD_MIX.reduce((n, [id, g]) => n + (g * PRICE[id]) / 1000, 0) / 150;
/** Dollars for one gram of a side, weighed as it is eaten. */
export function sidePrice(foodId: string): number {
  if (foodId === SALAD.id) return SALAD_PRICE;
  return ((FOOD_BY_ID.get(foodId)?.buy ?? 1) * (PRICE[SIDE_ITEM[foodId]] ?? 0)) / 1000;
}
