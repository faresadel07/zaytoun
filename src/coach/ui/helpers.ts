import { useTranslation } from '../../i18n';
import { FOOD_BY_ID } from '../foods';
import type { PlannedMeal, Side } from '../meals';
import { recipeById } from '../meals';
import { countAr } from '../shopping';
import type { Notice } from '../targets';
import type { Profile, Slot } from '../types';

export function useL() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  return { ar, l: (en: string, arText: string) => (ar ? arText : en) };
}
type L = ReturnType<typeof useL>['l'];

export const DAYS: [en: string, ar: string][] = [
  ['Sunday', 'الأحد'], ['Monday', 'الاثنين'], ['Tuesday', 'الثلاثاء'], ['Wednesday', 'الأربعاء'], ['Thursday', 'الخميس'], ['Friday', 'الجمعة'], ['Saturday', 'السبت'],
];
export const slotName = (slot: Slot, l: L, ramadan?: boolean): string => {
  if (ramadan) {
    if (slot === 'breakfast') return l('Suhoor', 'السحور');
    if (slot === 'lunch') return l('Iftar', 'الإفطار');
    if (slot === 'dinner') return l('Late meal', 'وجبة بعد التراويح');
  }
  return {
    breakfast: l('Breakfast', 'الفطور'), lunch: l('Lunch', 'الغداء'), dinner: l('Dinner', 'العشاء'), snack1: l('Snack', 'سناك'), snack2: l('Second snack', 'سناك ثانٍ'),
  }[slot];
};
const NORMAL: Slot[] = ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner'];
const RAMADAN: Slot[] = ['lunch', 'snack1', 'dinner', 'snack2', 'breakfast'];
export const inOrder = (meals: PlannedMeal[], ramadan?: boolean) => {
  const order = ramadan ? RAMADAN : NORMAL;
  return [...meals].sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot));
};

export const mealTitle = (m: PlannedMeal, ar: boolean) => {
  const r = recipeById(m.recipeId);
  return r ? (ar ? r.titleAr : r.title) : '';
};
export const recipeHref = (id: string, portion?: number) => `/recipe/fr-${id}${portion ? `?portion=${portion}` : ''}`;

const FRACTIONS: Record<string, [string, string]> = { '0.5': ['half', 'نصف'], '0.25': ['a quarter', 'ربع'], '0.75': ['three quarters', 'ثلاثة أرباع'] };
export function portionText(n: number, ar: boolean): string {
  const whole = Math.trunc(n); const part = n - whole;
  const f = part ? FRACTIONS[String(part)]?.[ar ? 1 : 0] : '';
  if (!ar) return whole === 0 ? `${f} serving`.replace('a quarter', 'quarter') : `${whole}${f ? ` and ${f}` : ''} ${n === 1 ? 'serving' : 'servings'}`;
  if (whole === 0) return `${f} حصة`;
  const base = countAr(whole, 'حصة واحدة', 'حصتان', 'حصص');
  return f ? `${whole === 1 ? 'حصة' : base} و${f}` : base;
}

export function sideText(s: Side, ar: boolean): string {
  const food = FOOD_BY_ID.get(s.foodId);
  if (!food) return '';
  const grams = Math.round(s.grams);
  const units = Math.round((s.grams / food.unitG) * 2) / 2;
  const name = ar ? food.ar : food.en;
  if (/^100/.test(food.unitEn) || units < 0.5) return `${name} ${grams} ${ar ? 'غ' : 'g'}`;
  const n = units === 0.5 ? (ar ? 'نصف' : 'half') : units % 1 ? `${Math.trunc(units)}½` : `${units}`;
  return ar ? `${name} ${grams} غ (${units === 1 ? '' : `${n} × `}${food.unitAr})` : `${name} ${grams} g (${n} × ${food.unitEn})`;
}

export const noticeText = (n: Notice, l: L): string => ({
  minor: l('You are under 18, so we do not plan a calorie deficit. Your plan covers growth and training.', 'عمرك أقل من 18، لذلك لا نضع لك عجزًا في السعرات. خطتك تغطي النمو والتمرين.'),
  underweight: l('Your weight is under the healthy range, so weight loss is off. Consider seeing a doctor.', 'وزنك أقل من النطاق الصحي، لذلك أوقفنا إنقاص الوزن. ننصحك بمراجعة طبيب.'),
  floor: l('We stopped at the lowest safe intake, so progress will be a little slower.', 'توقفنا عند أدنى حد آمن للسعرات، فسيكون التقدم أبطأ قليلًا.'),
  capped: l('That pace needs too large a deficit. We capped it at 25% of what you burn.', 'هذه السرعة تحتاج عجزًا كبيرًا، فحددناه عند 25% من استهلاكك.'),
  doctor: l('Please check with a doctor before you start a new diet or training plan.', 'راجع طبيبك قبل البدء بنظام غذائي أو تدريبي جديد.'),
}[n]);

export const DEFAULT_PROFILE: Profile = {
  sex: 'male', age: 22, heightCm: 172, weightKg: 72, goal: 'lose', pace: 'standard', lifestyle: 'mixed', trainDays: 3, minutes: 60, place: 'gym', level: 'beginner',
  limits: [], diet: 'all', avoid: [], carbs: 'balanced', mealsPerDay: 4, maxMinutes: 0, batch: false,
};

export const GOALS: Record<Profile['goal'], [en: string, ar: string]> = {
  lose: ['Lose fat', 'إنقاص الدهون'], recomp: ['Lose fat and build muscle', 'شد الجسم وبناء العضل'], maintain: ['Stay healthy', 'المحافظة على الصحة'], gain: ['Build muscle', 'زيادة العضل'],
};
