import { Link, useViewTransitionState } from 'react-router-dom';
import { Check, Lock, LockOpen, RefreshCw, SkipForward } from 'lucide-react';
import RecipeImage from '../../components/RecipeImage';
import { warmRecipe } from '../../lib/warm';
import { mealMacros, recipeById, type PlannedMeal } from '../meals';
import { mealTitle, portionText, recipeHref, sideText, slotName, useL } from './helpers';

interface Props {
  meal: PlannedMeal; ramadan?: boolean; eaten?: boolean;
  /** Left out today; the other meals took its place. */
  skipped?: boolean;
  onEat?: () => void; onSwap?: () => void; onLock?: () => void; onSkip?: () => void;
}
export default function MealRow({ meal, ramadan, eaten, skipped, onEat, onSwap, onLock, onSkip }: Props) {
  const { ar, l } = useL();
  const r = recipeById(meal.recipeId);
  const to = recipeHref(meal.recipeId, meal.portion);
  const moving = useViewTransitionState(to);
  if (!r) return null;
  const link = { to, viewTransition: true, state: { image: r.image }, onPointerDown: warmRecipe };
  const m = mealMacros(meal);
  const title = mealTitle(meal, ar);
  const tool = 'inline-flex h-11 items-center gap-2 text-[14px] font-medium text-ink-600 hover:text-ink-900';
  if (skipped) return (
    <article className="flex items-center justify-between gap-4 border-b border-ink-100 py-3 text-[15px] text-ink-500">
      <span>{l(`${slotName(meal.slot, l, ramadan)} skipped. The other meals make up for it.`, `تخطيت ${slotName(meal.slot, l, ramadan)}، وعوّضناه في بقية الوجبات.`)}</span>
      <button type="button" onClick={onSkip} className="h-11 flex-none font-medium text-ink-900">{l('Undo', 'تراجع')}</button>
    </article>
  );
  return (
    <article className="grid grid-cols-[92px_1fr] gap-4 border-b border-ink-100 py-5 last:border-b-0 sm:grid-cols-[132px_1fr] sm:gap-5">
      <Link {...link} style={moving ? { viewTransitionName: 'dish' } : undefined} className="relative block aspect-square overflow-hidden bg-cream-200" tabIndex={-1} aria-hidden>
        <RecipeImage src={r.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      </Link>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-3 text-[14px] text-ink-500">
          <span>{slotName(meal.slot, l, ramadan)}{meal.leftover ? l(', from last night', '، من طبخة أمس') : ''}</span>
          <span className="flex-none tabular-nums">{Math.round(m.kcal)} {l('kcal', 'سعرة')}</span>
        </div>
        <h3 className="mt-0.5 text-[17px] font-semibold leading-snug text-ink-900">
          <Link {...link} className="hover:text-sage-600">{title}</Link>
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-ink-600">
          {[portionText(meal.portion, ar), ...meal.sides.map((s) => sideText(s, ar))].join(ar ? '، ' : ', ')}
        </p>
        <p className="mt-1 text-[14px] tabular-nums text-ink-500">
          {l(`${Math.round(m.protein)} g protein`, `${Math.round(m.protein)} غ بروتين`)}{r.minutes && !meal.leftover ? l(`, ${r.minutes} min`, `، ${r.minutes} دقيقة`) : ''}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-5">
          {onEat && (
            <button type="button" onClick={onEat} aria-pressed={!!eaten} className={`${tool} ${eaten ? '!text-sage-600' : ''}`}>
              <span className={`grid h-5 w-5 place-items-center border ${eaten ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-300'}`}>{eaten && <Check className="pop h-3.5 w-3.5" strokeWidth={3} />}</span>
              {l('Eaten', 'أكلتها')}
            </button>
          )}
          {onSwap && !meal.locked && <button type="button" onClick={onSwap} className={tool}><RefreshCw className="h-4 w-4" />{l('Swap', 'بدّل')}</button>}
          {onSkip && <button type="button" onClick={onSkip} className={tool}><SkipForward className="rtl-flip h-4 w-4" />{l('Skip', 'تخطَّ')}</button>}
          {onLock && <button type="button" onClick={onLock} aria-pressed={!!meal.locked} className={tool}>{meal.locked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}{meal.locked ? l('Kept', 'مثبتة') : l('Keep', 'ثبّت')}</button>}
        </div>
      </div>
    </article>
  );
}
