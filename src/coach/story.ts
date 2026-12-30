/**
 * How a plan was reached, step by step. Every number is read from the plan or
 * from the rules that made it, so what the visitor sees is what was calculated.
 */
import { EXERCISES, exercisePhoto } from './exercises';
import { dayMacros, foodFunnel, monthPrice, recipeById } from './meals';
import { countAr, dollarsAr, shoppingList } from './shopping';
import { targetsOf, type CoachState } from './store';
import { RANK } from './training';
import { ALLERGENS, goalName } from './ui/helpers';
import { UNWANTED, WITHOUT } from './diet';
import type { Limit } from './types';

export interface Step { id: string; title: string; lines: string[]; photos?: string[] }

const LIMIT: Record<Limit, [en: string, ar: string]> = { knee: ['knee', 'الركبة'], back: ['lower back', 'أسفل الظهر'], shoulder: ['shoulder', 'الكتف'] };
const few = <T,>(list: T[], n = 6) => [...new Set(list)].slice(0, n);

export function planStory(s: CoachState, ar: boolean): Step[] {
  const l = (en: string, arText: string) => (ar ? arText : en);
  const k = ar ? 1 : 0;
  const { profile: p, week, training } = s;
  const t = targetsOf(s);
  const and = (list: string[]) => (ar ? list.join(' و') : list.join(' and '));
  const recipes = (n: number) => l(`${n} recipes`, countAr(n, 'وصفة واحدة', 'وصفتين', 'وصفات', 'وصفة'));

  const funnel = foodFunnel(p, new Set(s.disliked));
  const out = [...ALLERGENS.filter((a) => p.avoid.includes(a.value)).map((a) => a.label[k]), ...UNWANTED.filter((w) => p.without?.includes(w)).map((w) => (ar ? WITHOUT[w].ar : WITHOUT[w].en))];
  const meals = week.flatMap((d) => d.meals);
  const kinds = new Set(meals.map((m) => m.recipeId)).size;
  const gap = Math.max(...week.map((d) => Math.abs(dayMacros(d).kcal - d.target.kcal)));
  const list = shoppingList(week, s.people);
  const items = list.aisles.reduce((n, a) => n + a.lines.length, 0);
  const moves = training.sessions.flatMap((x) => x.items);
  const suited = EXERCISES.filter((e) => e.places.includes(p.place) && e.level <= RANK[p.level]);
  const spared = suited.filter((e) => e.avoid.some((a) => p.limits.includes(a))).length;
  const change = Math.abs(t.weeklyChangeKg);

  const steps: Step[] = [
    { id: 'read', title: l('Reading your answers', 'أقرأ إجاباتك'), lines: [
      l(`${p.sex === 'male' ? 'Male' : 'Female'}, ${p.age} years, ${p.heightCm} cm, ${p.weightKg} kg.`, `${p.sex === 'male' ? 'ذكر' : 'أنثى'}، العمر ${p.age}، الطول ${p.heightCm} سم، الوزن ${p.weightKg} كغ.`),
      l(`Your goal: ${goalName(p)[0].toLowerCase()}.`, `هدفك: ${goalName(p)[1]}.`),
    ] },
    { id: 'energy', title: l('Working out what your body burns', 'أحسب ما يحرقه جسمك'), lines: [
      l(`At rest: ${Math.round(t.bmr)} kcal a day.`, `في الراحة: ${Math.round(t.bmr)} سعرة في اليوم.`),
      p.trainDays ? l(`With your day and your training: ${Math.round(t.tdee)} kcal.`, `مع حركة يومك وتمرينك: ${Math.round(t.tdee)} سعرة.`) : l(`With your daily movement: ${Math.round(t.tdee)} kcal.`, `مع حركة يومك: ${Math.round(t.tdee)} سعرة.`),
    ] },
    { id: 'target', title: l('Setting your daily target', 'أحدد هدفك اليومي'), lines: [
      l(`${t.average.kcal} kcal, ${t.average.protein} g protein, ${t.average.carbs} g carbs, ${t.average.fat} g fat.`, `${t.average.kcal} سعرة، ${t.average.protein} غ بروتين، ${t.average.carbs} غ كربوهيدرات، ${t.average.fat} غ دهون.`),
      ...(change >= 0.05 ? [l(`Expected: about ${change.toFixed(1)} kg ${t.weeklyChangeKg < 0 ? 'less' : 'more'} each week.`, `المتوقع: ${t.weeklyChangeKg < 0 ? 'ينزل' : 'يزيد'} وزنك نحو ${change.toFixed(1)} كغ في الأسبوع.`)] : []),
    ] },
    { id: 'recipes', title: l('Going through the recipes', 'أراجع الوصفات'), lines: [
      l(`Checked ${recipes(funnel.all)}, ingredient by ingredient.`, `راجعت مكونات ${recipes(funnel.all)}.`),
      ...(funnel.blocked && out.length ? [l(`Left out ${recipes(funnel.blocked)} because of what you do not eat: ${out.join(', ')}.`, `استبعدت ${recipes(funnel.blocked)} بسبب ما لا تأكله: ${out.join('، ')}.`)] : []),
      l(`${recipes(funnel.left)} suit you.`, `${countAr(funnel.left, 'وصفة واحدة تناسبك', 'وصفتان تناسبانك', 'وصفات تناسبك', 'وصفة تناسبك')}.`),
    ] },
    { id: 'meals', title: l('Building seven days of meals', 'أرتّب وجبات سبعة أيام'), photos: few(meals.map((m) => recipeById(m.recipeId)?.image).filter((x): x is string => !!x)), lines: [
      l(`${meals.length} meals from ${kinds} different dishes.`, `${countAr(meals.length, 'وجبة', 'وجبتان', 'وجبات', 'وجبة')} من ${countAr(kinds, 'طبق واحد', 'طبقين', 'أطباق مختلفة', 'طبقًا مختلفًا')}.`),
      l('Portions set in grams, so each day meets its target.', 'ضبطت الكميات بالغرام ليصل كل يوم إلى هدفه.'),
      l(`About $${monthPrice(week)} of food a month.`, `كلفة الأكل نحو ${dollarsAr(monthPrice(week))} في الشهر.`),
    ] },
  ];
  if (moves.length) steps.push({ id: 'training', title: l('Building your training', 'أبني جدول تمرينك'), photos: few(moves.map((m) => m.id)).map((id) => exercisePhoto(id)), lines: [
    `${training.sessions.map((x) => x.name[k]).join(ar ? '، ' : ', ')}.`,
    l(`${moves.length} exercises over ${training.sessions.length} days, chosen from ${suited.length - spared} that suit you.`, `${countAr(moves.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرينًا')} على ${countAr(training.sessions.length, 'يوم واحد', 'يومين', 'أيام')}، اخترتها من ${suited.length - spared} تناسبك.`),
    ...(spared ? [l(`Left out ${spared} that load your ${and(p.limits.map((x) => LIMIT[x][0]))}.`, `استبعدت ${countAr(spared, 'تمرينًا واحدًا يضغط', 'تمرينين يضغطان', 'تمارين تضغط', 'تمرينًا تضغط')} على ${and(p.limits.map((x) => LIMIT[x][1]))}.`)] : []),
  ] });
  steps.push({ id: 'check', title: l('Checking everything', 'أراجع كل شيء'), lines: [
    l(`The day furthest from its target is ${Math.round(gap)} kcal away.`, `أبعد يوم عن هدفه يفرق عنه ${Math.round(gap)} سعرة.`),
    l(`Shopping list ready: ${items} items.`, `قائمة التسوق جاهزة: ${countAr(items, 'غرض واحد', 'غرضان', 'أغراض', 'غرضًا')}.`),
  ] });
  return steps;
}
