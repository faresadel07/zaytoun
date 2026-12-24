import { useMemo } from 'react';
import RecipeImage from '../../components/RecipeImage';
import { alternatives, mealMacros } from '../meals';
import { update, type CoachState } from '../store';
import type { Slot } from '../types';
import { mealTitle, useL } from './helpers';
import { Sheet } from '../../components/Sheet';

export default function SwapSheet({ s, weekday, slot, onClose }: { s: CoachState; weekday: number; slot: Slot; onClose: () => void }) {
  const { ar, l } = useL();
  const current = s.week[weekday].meals.find((m) => m.slot === slot);
  const list = useMemo(() => alternatives(s.profile, s.week, weekday, slot, new Set(s.disliked)), [s.profile, s.week, s.disliked, weekday, slot]);
  const pick = (i: number, dislike = false) => {
    update((o) => ({
      week: o.week.map((d, w) => (w === weekday ? list[i].day : d)),
      ...(dislike && current ? { disliked: [...new Set([...o.disliked, current.recipeId])] } : {}),
    }));
    onClose();
  };
  return (
    <Sheet title={l('Swap this meal', 'بدّل هذه الوجبة')} onClose={onClose}>
      <p className="mb-4 text-[15px] leading-relaxed text-ink-600">{l('Whatever you pick, the sides and portions change so the day still hits your numbers.', 'مهما اخترت، تتغير الكميات والإضافات ليبقى يومك على أرقامك.')}</p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
        {list.map((a, i) => {
          const meal = a.day.meals.find((m) => m.slot === slot);
          const m = meal && mealMacros(meal);
          return (
            <li key={a.recipe.id}>
              <button type="button" onClick={() => pick(i)} className="group block w-full text-start">
                <span className="relative block aspect-[4/3] overflow-hidden bg-cream-200"><RecipeImage src={a.recipe.image} alt="" className="absolute inset-0 h-full w-full object-cover" /></span>
                <span className="mt-2 block text-[15px] font-semibold leading-snug text-ink-900 group-hover:text-sage-600">{ar ? a.recipe.titleAr : a.recipe.title}</span>
                {m && <span className="mt-0.5 block text-[13px] tabular-nums text-ink-500">{l(`${Math.round(m.kcal)} kcal, ${Math.round(m.protein)} g protein`, `${Math.round(m.kcal)} سعرة، ${Math.round(m.protein)} غ بروتين`)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {!list.length && <p className="text-ink-600">{l('No other meal fits your filters. Loosen them in your settings.', 'لا توجد وجبة أخرى تناسب اختياراتك. خفّفها من الإعدادات.')}</p>}
      {list.length > 0 && current && (
        <button type="button" onClick={() => pick(0, true)} className="mt-8 min-h-[44px] text-start text-[15px] font-medium text-terracotta-600 hover:underline">
          {l(`Never suggest ${mealTitle(current, ar)} again`, `لا تقترح «${mealTitle(current, ar)}» مرة أخرى`)}
        </button>
      )}
    </Sheet>
  );
}
