import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { mealMacros, recipeById } from '../../coach/meals';
import { isoDay } from '../../coach/progress';
import { useCoach } from '../../coach/store';
import { inOrder, mealTitle, recipeHref, slotName, useL } from '../../coach/ui/helpers';
import { Bar } from '../../coach/ui/parts';
import ExampleDay from './ExampleDay';

/** Today's meals and training from the visitor's own plan. */
export default function MyDay() {
  const s = useCoach();
  const { ar, l } = useL();
  if (!s) return <ExampleDay />;
  const weekday = new Date().getDay();
  const day = s.week[weekday];
  const eaten = s.eaten[isoDay()] ?? {};
  const kcal = Object.values(eaten).reduce((n, m) => n + (m?.[0] ?? 0), 0);
  const session = s.training.sessions.find((x) => x.weekday === weekday);
  return (
    <section className="border border-ink-100 p-5 md:p-6">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{l('Today', 'يومك')}</h2>
        <p className="text-[15px] tabular-nums text-ink-500">{l(`${Math.round(kcal)} of ${day.target.kcal} kcal`, `${Math.round(kcal)} من ${day.target.kcal} سعرة`)}</p>
      </div>
      <Bar value={kcal} max={day.target.kcal} />
      <ul className="mt-4">
        {inOrder(day.meals, s.profile.ramadan).map((m) => (
          <li key={m.slot} className="border-t border-ink-100">
            <Link to={recipeHref(m.recipeId, m.portion)} className="group flex items-center gap-4 py-2.5">
              <img src={recipeById(m.recipeId)?.image} alt="" width={56} height={56} className="h-14 w-14 flex-none object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-ink-500">{slotName(m.slot, l, s.profile.ramadan)}</span>
                <span className="block text-[15px] font-semibold leading-snug group-hover:text-sage-600">{mealTitle(m, ar)}</span>
              </span>
              {eaten[m.slot] ? <Check className="h-5 w-5 flex-none text-sage-600" aria-label={l('Eaten', 'أكلتها')} /> : <span className="flex-none text-[14px] tabular-nums text-ink-500">{Math.round(mealMacros(m).kcal)} {l('kcal', 'سعرة')}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {session && (
        <Link to="/plan?tab=training" className="mt-1 flex min-h-12 items-center justify-between gap-3 border-t border-ink-100 pt-3 text-[15px] font-semibold hover:text-sage-600">
          <span>{session.name[ar ? 1 : 0]}<span className="ms-2 font-normal text-ink-500">{l(`about ${session.minutes} min`, `نحو ${session.minutes} دقيقة`)}</span></span><ArrowRight className="rtl-flip h-4 w-4" />
        </Link>
      )}
    </section>
  );
}
