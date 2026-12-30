/**
 * Simple foods served beside a recipe. The planner measures these in grams to
 * close the gap between the recipes and the target, the way a dietitian would.
 * Values are per 100 g as eaten (USDA FoodData Central, rounded).
 */
import type { Allergen, Macros } from './types';

export type FoodSlot = 'breakfast' | 'main' | 'snack';
/** A meal takes at most one side from each group. */
export type FoodGroup = 'starch' | 'fruit' | 'protein' | 'dairy' | 'fat';
export interface Food {
  id: string; en: string; ar: string;
  per100: Macros; fibre: number; group: FoodGroup;
  /** Goes with sweet dishes such as oats, pancakes and smoothies. */
  sweet: boolean;
  /** One household unit, in grams. */
  unitG: number; unitEn: string; unitAr: string;
  step: number; max: number;
  slots: FoodSlot[];
  diet: 'vegan' | 'vegetarian' | 'meat';
  contains: Allergen[];
  aisle: 'produce' | 'protein' | 'dairy' | 'grains' | 'pantry';
  /** Cooked grams to grams bought, for the shopping list. */
  buy?: number;
}

const GROUPS: Record<FoodGroup, string[]> = {
  starch: ['rice', 'bulgur', 'potato', 'bread', 'oats', 'ricecake'],
  fruit: ['banana', 'apple', 'dates'],
  protein: ['eggs', 'whites', 'chicken', 'tuna', 'tofu', 'soychunks', 'peaprotein', 'lentils'],
  dairy: ['yogurt', 'labneh', 'milk'],
  fat: ['oliveoil', 'avocado', 'almonds', 'tahini', 'hummus'],
};
const SWEET = new Set(['oats', 'ricecake', 'banana', 'apple', 'dates', 'yogurt', 'milk', 'almonds', 'peaprotein', 'whites', 'eggs']);
const groupOf = (id: string) => (Object.keys(GROUPS) as FoodGroup[]).find((g) => GROUPS[g].includes(id)) ?? 'fruit';

const f = (
  id: string, en: string, ar: string, kcal: number, protein: number, carbs: number, fat: number, fibre: number,
  unitG: number, unitEn: string, unitAr: string, step: number, max: number,
  slots: FoodSlot[], diet: Food['diet'], contains: Allergen[], aisle: Food['aisle'], buy?: number,
): Food => ({ id, en, ar, per100: { kcal, protein, carbs, fat }, fibre, group: groupOf(id), sweet: SWEET.has(id), unitG, unitEn, unitAr, step, max, slots, diet, contains, aisle, buy });

export const FOODS: Food[] = [
  f('rice', 'Cooked rice', 'أرز مطبوخ', 130, 2.7, 28.2, 0.3, 0.4, 160, 'cup', 'كوب', 40, 320, ['main'], 'vegan', [], 'grains', 0.36),
  f('bulgur', 'Cooked bulgur', 'برغل مطبوخ', 83, 3.1, 18.6, 0.2, 4.5, 180, 'cup', 'كوب', 45, 270, ['main'], 'vegan', ['gluten'], 'grains', 0.35),
  f('potato', 'Boiled potato', 'بطاطا مسلوقة', 87, 1.9, 20.1, 0.1, 1.8, 150, 'medium', 'حبة وسط', 50, 350, ['main'], 'vegan', [], 'produce'),
  f('bread', 'Whole wheat pita', 'خبز قمح كامل', 262, 9.8, 55, 1.7, 6.1, 60, 'loaf', 'رغيف صغير', 30, 120, ['breakfast', 'main'], 'vegan', ['gluten'], 'grains'),
  f('oats', 'Oats', 'شوفان', 379, 13.2, 67.7, 6.5, 10.1, 40, 'half cup', 'نصف كوب', 10, 60, ['breakfast'], 'vegan', ['gluten'], 'grains'),
  f('ricecake', 'Rice cakes', 'كعك الأرز', 387, 8.2, 81.5, 2.8, 4.2, 9, 'piece', 'قطعة', 9, 45, ['breakfast', 'snack'], 'vegan', [], 'grains'),
  f('banana', 'Banana', 'موز', 89, 1.1, 22.8, 0.3, 2.6, 120, 'medium', 'حبة وسط', 60, 120, ['breakfast', 'snack'], 'vegan', [], 'produce'),
  f('apple', 'Apple', 'تفاح', 52, 0.3, 13.8, 0.2, 2.4, 180, 'medium', 'حبة وسط', 90, 180, ['snack'], 'vegan', [], 'produce'),
  f('dates', 'Dates', 'تمر', 277, 1.8, 75, 0.2, 6.7, 24, 'large date', 'حبة كبيرة', 24, 72, ['breakfast', 'snack'], 'vegan', [], 'produce'),
  f('eggs', 'Boiled eggs', 'بيض مسلوق', 155, 12.6, 1.1, 10.6, 0, 50, 'egg', 'حبة', 50, 150, ['breakfast', 'snack'], 'vegetarian', ['egg'], 'protein'),
  f('whites', 'Egg whites', 'بياض بيض', 52, 10.9, 0.7, 0.2, 0, 33, 'white', 'بياضة', 33, 198, ['breakfast'], 'vegetarian', ['egg'], 'protein'),
  f('chicken', 'Grilled chicken breast', 'صدر دجاج مشوي', 165, 31, 0, 3.6, 0, 100, '100 g', '100 غم', 25, 200, ['main'], 'meat', [], 'protein', 1.33),
  f('tuna', 'Tuna in water, drained', 'تونة بالماء مصفّاة', 116, 25.5, 0, 0.8, 0, 110, 'can', 'علبة', 55, 110, ['main', 'snack'], 'meat', ['fish'], 'protein'),
  f('tofu', 'Firm tofu', 'توفو متماسك', 144, 17.3, 2.8, 8.7, 2.3, 100, '100 g', '100 غم', 50, 250, ['breakfast', 'main', 'snack'], 'vegan', [], 'protein'),
  f('soychunks', 'Soy chunks, dry weight', 'قطع صويا، وزن جاف', 330, 51, 32, 1.2, 14, 30, 'half cup', 'نصف كوب', 10, 60, ['main'], 'vegan', [], 'protein'),
  f('peaprotein', 'Pea protein powder', 'مسحوق بروتين البازلاء', 380, 78, 6, 5, 4, 30, 'scoop', 'مكيال', 15, 45, ['breakfast', 'snack'], 'vegan', [], 'pantry'),
  f('lentils', 'Cooked lentils', 'عدس مطبوخ', 116, 9, 20.1, 0.4, 7.9, 200, 'cup', 'كوب', 50, 250, ['main'], 'vegan', [], 'pantry', 0.42),
  f('yogurt', 'Low fat Greek yogurt', 'لبن يوناني قليل الدسم', 73, 10, 3.9, 1.9, 0, 170, 'small tub', 'علبة صغيرة', 50, 300, ['breakfast', 'main', 'snack'], 'vegetarian', ['dairy'], 'dairy'),
  f('labneh', 'Labneh', 'لبنة', 160, 8, 5, 12, 0, 30, '2 tbsp', 'ملعقتان كبيرتان', 15, 60, ['breakfast'], 'vegetarian', ['dairy'], 'dairy'),
  f('milk', 'Low fat milk', 'حليب قليل الدسم', 50, 3.4, 4.9, 1.9, 0, 245, 'cup', 'كوب', 125, 375, ['breakfast', 'snack'], 'vegetarian', ['dairy'], 'dairy'),
  f('oliveoil', 'Olive oil', 'زيت زيتون', 884, 0, 0, 100, 0, 13.5, 'tbsp', 'ملعقة كبيرة', 4.5, 13.5, ['breakfast', 'main'], 'vegan', [], 'pantry'),
  f('avocado', 'Avocado', 'أفوكادو', 160, 2, 8.5, 14.7, 6.7, 100, 'half', 'نصف حبة', 50, 100, ['breakfast', 'main'], 'vegan', [], 'produce'),
  f('almonds', 'Almonds', 'لوز', 579, 21.2, 21.6, 49.9, 12.5, 14, 'small handful', 'حفنة صغيرة', 7, 42, ['breakfast', 'snack'], 'vegan', ['nuts'], 'pantry'),
  f('tahini', 'Tahini', 'طحينة', 595, 17, 21.2, 53.8, 9.3, 15, 'tbsp', 'ملعقة كبيرة', 7.5, 30, ['breakfast', 'main'], 'vegan', [], 'pantry'),
  f('hummus', 'Hummus', 'حمص متبّل', 166, 7.9, 14.3, 9.6, 6, 60, 'quarter cup', 'ربع كوب', 30, 120, ['breakfast', 'snack'], 'vegan', [], 'pantry'),
];

/** Every main meal carries a bowl of vegetables. */
export const SALAD: Food = f('salad', 'Green salad', 'سلطة خضار', 20, 1.1, 4, 0.2, 1.8, 150, 'bowl', 'صحن', 150, 150, ['main'], 'vegan', [], 'produce');

export const FOOD_BY_ID = new Map([...FOODS, SALAD].map((x) => [x.id, x]));

/** Side food id to the shop item it is bought as. */
export const SIDE_ITEM: Record<string, string> = {
  rice: 'rice', bulgur: 'bulgur', potato: 'potato', bread: 'bread', oats: 'oats', ricecake: 'ricecake', banana: 'banana', apple: 'applefruit', dates: 'dates',
  eggs: 'egg', whites: 'eggwhite', chicken: 'chicken', tuna: 'tuna', tofu: 'tofu', soychunks: 'soy', peaprotein: 'whey', lentils: 'lentils', yogurt: 'yogurt',
  labneh: 'labneh', milk: 'milk', oliveoil: 'oliveoil', avocado: 'avocado', almonds: 'nuts', tahini: 'tahini', hummus: 'hummus',
};
/** A 150 g bowl of salad. */
export const SALAD_MIX: [string, number][] = [['cucumber', 60], ['tomato', 60], ['lettuce', 30]];
