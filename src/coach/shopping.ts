/** One shopping list for the whole week: recipe ingredients scaled by portion, plus the measured sides. */
import { FOOD_BY_ID } from './foods';
import { ITEM_BY_ID, gramsToBuy, parseIngredient, type Aisle, type Item } from './ingredients';
import { recipeById, type PlannedDay } from './meals';

export interface ShoppingLine { item: Item; grams: number; meals: number }
export interface ShoppingList { aisles: { aisle: Aisle; lines: ShoppingLine[] }[]; staples: Item[] }

export const AISLES: Record<Aisle, [en: string, ar: string]> = {
  produce: ['Vegetables and fruit', 'خضار وفواكه'], protein: ['Meat, fish and eggs', 'لحوم وأسماك وبيض'], dairy: ['Dairy', 'ألبان وأجبان'],
  grains: ['Grains and bread', 'حبوب وخبز'], pantry: ['Pantry', 'مونة ومعلبات'], spices: ['Spices', 'بهارات'],
};
const ORDER: Aisle[] = ['produce', 'protein', 'dairy', 'grains', 'pantry'];

/** Side food id to the shop item it is bought as. */
const SIDE_ITEM: Record<string, string> = {
  rice: 'rice', bulgur: 'bulgur', potato: 'potato', bread: 'bread', oats: 'oats', ricecake: 'ricecake', banana: 'banana', apple: 'applefruit', dates: 'dates',
  eggs: 'egg', whites: 'eggwhite', chicken: 'chicken', tuna: 'tuna', tofu: 'tofu', soychunks: 'soy', peaprotein: 'whey', lentils: 'lentils', yogurt: 'yogurt',
  labneh: 'labneh', milk: 'milk', oliveoil: 'oliveoil', avocado: 'avocado', almonds: 'nuts', tahini: 'tahini', hummus: 'hummus',
};
/** A 150 g bowl of salad. */
const SALAD_MIX: [string, number][] = [['cucumber', 60], ['tomato', 60], ['lettuce', 30]];
/** Things a kitchen already has: listed once, without amounts. */
const STAPLE = new Set(['garlicpowder', 'onionpowder', 'chilipowder', 'blackpepper', 'spices', 'baking', 'vinegar', 'soysauce', 'hotsauce', 'sauces', 'mustard', 'oil', 'sesameoil', 'sugar', 'cornstarch']);

export function shoppingList(week: PlannedDay[], people = 1): ShoppingList {
  const sum = new Map<string, { grams: number; meals: number }>();
  const staples = new Set<string>();
  const put = (id: string, grams: number) => {
    if (STAPLE.has(id)) { staples.add(id); return; }
    const row = sum.get(id) ?? { grams: 0, meals: 0 };
    row.grams += grams * people; row.meals += 1;
    sum.set(id, row);
  };
  for (const day of week) for (const m of day.meals) {
    const r = recipeById(m.recipeId);
    const k = r ? m.portion / Math.max(1, r.servings) : 0;
    r?.ingredients.forEach((line) => {
      const p = parseIngredient(line);
      if (p) put(p.item.id, gramsToBuy(p) * k);
    });
    for (const s of m.sides) {
      if (s.foodId === 'salad') SALAD_MIX.forEach(([id, g]) => put(id, (g * s.grams) / 150));
      const food = FOOD_BY_ID.get(s.foodId);
      const id = SIDE_ITEM[s.foodId];
      if (food && id) put(id, s.grams * (food.buy ?? 1));
    }
  }
  const lines = [...sum].map(([id, v]) => ({ item: ITEM_BY_ID.get(id)!, ...v }));
  return {
    aisles: ORDER.map((aisle) => ({
      aisle,
      lines: lines.filter((l) => l.item.aisle === aisle).sort((a, b) => b.grams - a.grams),
    })).filter((g) => g.lines.length),
    staples: [...staples].map((id) => ITEM_BY_ID.get(id)!),
  };
}

/** Arabic counts change form: 1, 2, 3 to 10, 11 and up. */
export function countAr(n: number, one: string, two: string, few: string, many = one): string {
  return n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
}

/** Rounded up, the way it is sold: pieces for whole produce and eggs, otherwise grams. */
export function amount(l: ShoppingLine, ar: boolean): string {
  const { item, grams } = l;
  if (grams < 1) return ar ? 'حسب الحاجة' : 'as needed';
  if (item.id === 'egg') { const n = Math.ceil(grams / 50 - 0.05); return ar ? countAr(n, 'بيضة', 'بيضتان', 'بيضات') : `${n}`; }
  const weight = (g: number) => {
    if (g > 950) return `${Math.ceil(g / 100) / 10} ${ar ? 'كغ' : 'kg'}`;
    const step = g < 50 ? 5 : g < 250 ? 10 : 50;
    return `${Math.ceil(g / step) * step} ${ar ? 'غ' : 'g'}`;
  };
  if (item.aisle === 'produce' && item.piece >= 60) {
    const n = Math.max(1, Math.ceil(grams / item.piece - 0.15));
    return `${weight(grams)} (${ar ? `نحو ${countAr(n, 'حبة', 'حبتين', 'حبات')}` : `about ${n}`})`;
  }
  return weight(grams);
}

export function listAsText(list: ShoppingList, ar: boolean): string {
  const parts = list.aisles.map((g) => `${AISLES[g.aisle][ar ? 1 : 0]}\n${g.lines.map((l) => `- ${ar ? l.item.ar : l.item.en}: ${amount(l, ar)}`).join('\n')}`);
  if (list.staples.length) parts.push(`${ar ? 'تأكد أنها عندك' : 'Check you have'}\n- ${list.staples.map((i) => (ar ? i.ar : i.en)).join(ar ? '، ' : ', ')}`);
  return parts.join('\n\n');
}
