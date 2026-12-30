/** Food people eat outside the plan, with usual values for a usual portion. All of them are estimates. */
import type { Macros } from './types';

export interface OutsideFood extends Macros { id: string; en: string; ar: string }
/** Something eaten outside the plan: a food from the list, only its energy, or a plate read from a photo with its own values. */
export interface Extra { id: string; n: number; kcal?: number; name?: string; protein?: number; carbs?: number; fat?: number }

export const OUTSIDE: OutsideFood[] = [
  { id: 'shawarma', en: 'Chicken shawarma sandwich', ar: 'سندويش شاورما دجاج', kcal: 480, protein: 30, carbs: 42, fat: 21 },
  { id: 'falafel', en: 'Falafel sandwich', ar: 'سندويش فلافل', kcal: 430, protein: 13, carbs: 55, fat: 17 },
  { id: 'burger', en: 'Burger', ar: 'برغر', kcal: 535, protein: 27, carbs: 45, fat: 27 },
  { id: 'friedchicken', en: 'Fried chicken, 2 pieces', ar: 'دجاج مقلي، قطعتان', kcal: 490, protein: 36, carbs: 18, fat: 30 },
  { id: 'pizza', en: 'Pizza, one slice', ar: 'بيتزا، شريحة', kcal: 285, protein: 12, carbs: 36, fat: 10 },
  { id: 'fries', en: 'Fries, medium', ar: 'بطاطا مقلية، وسط', kcal: 340, protein: 4, carbs: 44, fat: 16 },
  { id: 'mansaf', en: 'Mansaf, one plate', ar: 'منسف، صحن', kcal: 845, protein: 45, carbs: 80, fat: 38 },
  { id: 'maqluba', en: 'Maqluba, one plate', ar: 'مقلوبة، صحن', kcal: 615, protein: 32, carbs: 72, fat: 22 },
  { id: 'kabsa', en: 'Kabsa, one plate', ar: 'كبسة، صحن', kcal: 675, protein: 38, carbs: 80, fat: 22 },
  { id: 'zaatar', en: 'Zaatar manousheh', ar: 'منقوشة زعتر', kcal: 420, protein: 10, carbs: 52, fat: 19 },
  { id: 'cheesepie', en: 'Cheese manousheh', ar: 'منقوشة جبنة', kcal: 480, protein: 20, carbs: 50, fat: 22 },
  { id: 'sambousek', en: 'Sambousek, 2 pieces', ar: 'سمبوسك، حبتان', kcal: 260, protein: 7, carbs: 24, fat: 15 },
  { id: 'hummus', en: 'Hummus with oil, a bowl', ar: 'حمص بالزيت، صحن', kcal: 350, protein: 10, carbs: 24, fat: 24 },
  { id: 'rice', en: 'Rice, one plate', ar: 'أرز، صحن', kcal: 255, protein: 5, carbs: 56, fat: 1 },
  { id: 'bread', en: 'Arabic bread, a small loaf', ar: 'خبز عربي، رغيف صغير', kcal: 165, protein: 5.5, carbs: 33, fat: 1 },
  { id: 'noodles', en: 'Instant noodles', ar: 'نودلز سريعة', kcal: 375, protein: 8, carbs: 52, fat: 15 },
  { id: 'kunafa', en: 'Kunafa, one piece', ar: 'كنافة، قطعة', kcal: 485, protein: 10, carbs: 55, fat: 25 },
  { id: 'qatayef', en: 'Qatayef, 2 pieces', ar: 'قطايف، حبتان', kcal: 330, protein: 5, carbs: 42, fat: 16 },
  { id: 'baklava', en: 'Baklava, one piece', ar: 'بقلاوة، قطعة', kcal: 215, protein: 3, carbs: 24, fat: 12 },
  { id: 'cake', en: 'Cake, one slice', ar: 'كيك، شريحة', kcal: 370, protein: 5, carbs: 50, fat: 17 },
  { id: 'icecream', en: 'Ice cream, 2 scoops', ar: 'بوظة، كرتان', kcal: 270, protein: 5, carbs: 32, fat: 14 },
  { id: 'chocolate', en: 'Chocolate bar', ar: 'لوح شوكولاتة', kcal: 240, protein: 3, carbs: 27, fat: 13 },
  { id: 'croissant', en: 'Croissant', ar: 'كرواسون', kcal: 270, protein: 5, carbs: 31, fat: 14 },
  { id: 'doughnut', en: 'Doughnut', ar: 'دونات', kcal: 265, protein: 4, carbs: 31, fat: 14 },
  { id: 'chips', en: 'Chips, small bag', ar: 'شيبس، كيس صغير', kcal: 270, protein: 3, carbs: 26, fat: 17 },
  { id: 'nuts', en: 'Nuts, a handful', ar: 'مكسرات، حفنة', kcal: 180, protein: 6, carbs: 6, fat: 15 },
  { id: 'dates', en: 'Dates, 3 pieces', ar: 'تمر، 3 حبات', kcal: 75, protein: 0.5, carbs: 18, fat: 0 },
  { id: 'banana', en: 'Banana', ar: 'موزة', kcal: 105, protein: 1, carbs: 27, fat: 0 },
  { id: 'apple', en: 'Apple', ar: 'تفاحة', kcal: 95, protein: 0, carbs: 25, fat: 0 },
  { id: 'soda', en: 'Soft drink, a can', ar: 'مشروب غازي، علبة', kcal: 140, protein: 0, carbs: 35, fat: 0 },
  { id: 'juice', en: 'Juice, a glass', ar: 'عصير، كأس', kcal: 115, protein: 1, carbs: 27, fat: 0 },
  { id: 'latte', en: 'Latte', ar: 'لاتيه', kcal: 190, protein: 10, carbs: 15, fat: 10 },
  { id: 'icedcoffee', en: 'Sweet iced coffee', ar: 'قهوة مثلجة محلاة', kcal: 240, protein: 4, carbs: 36, fat: 9 },
];
export const OUTSIDE_BY_ID = new Map(OUTSIDE.map((x) => [x.id, x]));
export const CUSTOM = 'custom';
export const PHOTO = 'photo';
const upTo = (v: unknown, most: number) => typeof v === 'number' && v >= 0 && v <= most;

export function validExtra(v: unknown): v is Extra {
  if (typeof v !== 'object' || v === null) return false;
  const x = v as Extra;
  if (typeof x.n !== 'number' || !(x.n > 0 && x.n <= 20)) return false;
  if (x.id === PHOTO) return typeof x.name === 'string' && x.name.length > 0 && x.name.length <= 120 && upTo(x.kcal, 5000) && upTo(x.protein, 1000) && upTo(x.carbs, 1000) && upTo(x.fat, 1000);
  return x.id === CUSTOM ? typeof x.kcal === 'number' && x.kcal > 0 && x.kcal <= 5000 : OUTSIDE_BY_ID.has(x.id);
}

export function extraMacros(x: Extra): Macros {
  if (x.id === PHOTO) return { kcal: (x.kcal ?? 0) * x.n, protein: (x.protein ?? 0) * x.n, carbs: (x.carbs ?? 0) * x.n, fat: (x.fat ?? 0) * x.n };
  // With energy alone, take the usual mix of a mixed meal: 15% protein, 50% carbohydrate, 35% fat.
  const kcal = x.kcal ?? 0;
  const f: Macros = OUTSIDE_BY_ID.get(x.id) ?? { kcal, protein: (kcal * 0.15) / 4, carbs: (kcal * 0.5) / 4, fat: (kcal * 0.35) / 9 };
  return { kcal: f.kcal * x.n, protein: f.protein * x.n, carbs: f.carbs * x.n, fat: f.fat * x.n };
}
