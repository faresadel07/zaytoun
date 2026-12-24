import { useDeferredValue, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import RecipeImage from '../../components/RecipeImage';
import { Sheet, useDismiss } from '../../components/Sheet';
import { plain } from '../../lib/plain';
import { alternatives, candidates, fitAll, mealMacros, type Alternative } from '../meals';
import { replaceDay, type CoachState } from '../store';
import type { Slot } from '../types';
import { mealTitle, useL } from './helpers';

interface Props { s: CoachState; weekday: number; slot: Slot; onClose: () => void }

export default function SwapSheet(props: Props) {
  const { l } = useL();
  return <Sheet title={l('Swap this meal', 'بدّل هذه الوجبة')} onClose={props.onClose}><Choices {...props} /></Sheet>;
}

function Choices({ s, weekday, slot, onClose }: Props) {
  const { ar, l } = useL();
  const dismiss = useDismiss();
  const [q, setQ] = useState('');
  const current = s.week[weekday].meals.find((m) => m.slot === slot);
  const query = useDeferredValue(plain(q).trim());
  const { profile, week } = s;
  const no = useMemo(() => new Set(s.disliked), [s.disliked]);
  const best = useMemo(() => alternatives(profile, week, weekday, slot, no), [profile, week, weekday, slot, no]);
  const names = useMemo(() => candidates(profile, week, slot, no, true).map((r) => ({ r, text: plain(`${r.titleAr} ${r.title}`) })), [profile, week, slot, no]);
  const list = useMemo(() => {
    if (!query) return best;
    const words = query.split(/\s+/);
    return fitAll(names.filter((x) => words.every((w) => x.text.includes(w))).slice(0, 24).map((x) => x.r), profile, week[weekday], slot, no);
  }, [query, best, names, profile, week, weekday, slot, no]);
  const pick = (a: Alternative, never?: string) => dismiss(() => { replaceDay(a.day, never); onClose(); });

  return (
    <>
      <p className="text-[15px] leading-relaxed text-ink-600">{l('Whatever you pick, the amounts change so the day still hits your numbers.', 'مهما اخترت، تتغير الكميات ليبقى يومك على أرقامك.')}</p>
      <label className="my-5 flex h-12 items-center gap-3 bg-cream-100 px-4 focus-within:ring-2 focus-within:ring-sage-600">
        <Search aria-hidden className="h-[18px] w-[18px] flex-none text-ink-500" />
        <span className="sr-only">{l('Search meals', 'ابحث عن وجبة')}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l(`Search ${names.length} meals that suit you`, `ابحث بين الوجبات التي تناسبك (${names.length})`)} className="h-full w-full min-w-0 bg-transparent text-[16px] outline-none placeholder:text-ink-500" />
      </label>
      <ul className="grid min-h-[40dvh] grid-cols-2 content-start gap-x-4 gap-y-6 sm:grid-cols-3">
        {list.map((a) => {
          const meal = a.day.meals.find((m) => m.slot === slot);
          const m = meal && mealMacros(meal);
          return (
            <li key={a.recipe.id}>
              <button type="button" onClick={() => pick(a)} className="group block w-full text-start">
                <span className="relative block aspect-[4/3] overflow-hidden bg-cream-200"><RecipeImage src={a.recipe.image} alt="" className="absolute inset-0 h-full w-full object-cover" /></span>
                <span className="mt-2 block text-[15px] font-semibold leading-snug text-ink-900 group-hover:text-sage-600">{ar ? a.recipe.titleAr : a.recipe.title}</span>
                {m && <span className="mt-0.5 block text-[13px] tabular-nums text-ink-500">{l(`${Math.round(m.kcal)} kcal, ${Math.round(m.protein)} g protein`, `${Math.round(m.kcal)} سعرة، ${Math.round(m.protein)} غ بروتين`)}</span>}
              </button>
            </li>
          );
        })}
        {!list.length && <li className="col-span-full text-[15px] leading-relaxed text-ink-600">{query ? l('No meal with this name suits your choices.', 'لا توجد وجبة بهذا الاسم تناسب اختياراتك.') : l('No other meal fits your choices. Loosen them in your answers.', 'لا توجد وجبة أخرى تناسب اختياراتك. خفّفها من إجاباتك.')}</li>}
      </ul>
      {!query && best.length > 0 && current && (
        <button type="button" onClick={() => pick(best[0], current.recipeId)} className="mt-8 min-h-[44px] text-start text-[15px] font-medium text-terracotta-600 hover:underline">
          {l(`Never suggest ${mealTitle(current, ar)} again`, `لا تقترح «${mealTitle(current, ar)}» مرة أخرى`)}
        </button>
      )}
    </>
  );
}
