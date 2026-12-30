import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { mealMacros, recipeById } from '../../coach/meals';
import { isoDay } from '../../coach/progress';
import { eatenOn, mealsToday, useCoach } from '../../coach/store';
import { inOrder, mealTitle, recipeHref, slotName, useL } from '../../coach/ui/helpers';
import { facts, nowIn, type Part } from './day';
import Stage from './Stage';

/** Today from the visitor's own plan, on the same stage as the example. */
export default function MyStage() {
  const s = useCoach();
  const { ar, l } = useL();
  if (!s) return null;
  const weekday = new Date().getDay();
  const day = s.week[weekday];
  const session = s.training.sessions.find((x) => x.weekday === weekday);
  const eaten = eatenOn(s, isoDay()).kcal;
  const parts: Part[] = inOrder(mealsToday(s, isoDay(), weekday), s.profile.ramadan).map((m) => {
    const { kcal, protein } = mealMacros(m);
    return { key: m.slot, slot: slotName(m.slot, l, s.profile.ramadan), title: mealTitle(m, ar), facts: facts(Math.round(kcal), Math.round(protein), ar), image: recipeById(m.recipeId)?.image ?? '', to: recipeHref(m.recipeId, m.portion) };
  });
  if (session) parts.splice(parts.length - 1, 0, { key: 'training', slot: l('Training', 'التمرين'), title: session.name[ar ? 1 : 0], facts: l(`about ${session.minutes} min`, `نحو ${session.minutes} دقيقة`), image: '/day/dumbbells.webp', to: '/plan?tab=training' });
  return (
    <Stage parts={parts} start={s.profile.ramadan ? 0 : nowIn(new Date().getHours(), parts.length)} label={l('Your day', 'يومك')}>
      <h1 className="text-[2rem] font-semibold leading-tight md:text-6xl">{l('Your day is ready', 'يومك جاهز')}</h1>
      <p className="mt-1 text-[16px] tabular-nums text-white/80">{l(`${Math.round(eaten)} of ${day.target.kcal} kcal so far`, `${Math.round(eaten)} من ${day.target.kcal} سعرة حتى الآن`)}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 md:max-w-md"><Link to="/plan" className="btn-light">{l('Open my plan', 'افتح خطتي')}</Link><Link to="/plan?new=1" className="btn-ghost">{l('New schedules', 'جدولان جديدان')}</Link><Link to="/scan" className="btn-primary col-span-2"><Camera aria-hidden className="h-5 w-5" />{l('Photograph your meal, see its calories', 'صوّر وجبتك واعرف سعراتها')}</Link></div>
    </Stage>
  );
}
