import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Minus, Plus, Utensils } from 'lucide-react';
import { mealMacros } from '../meals';
import { isoDay } from '../progress';
import { changeToday, eatenOn, mealsToday, targetsOf, update, type CoachState } from '../store';
import { MUSCLES, EXERCISE_BY_ID } from '../exercises';
import type { Slot } from '../types';
import { inOrder, useL } from './helpers';
import MealRow from './MealRow';
import OutsideSheet from './OutsideSheet';
import { Bar, Card, Heading, MacroBars } from './parts';
import Rings from './Rings';
import SwapSheet from './SwapSheet';

const CUP = 0.25;
const Key = ({ color, children }: { color: string; children: ReactNode }) => <li className="flex items-center gap-2"><span aria-hidden className={`h-2.5 w-2.5 flex-none ${color}`} />{children}</li>;

export default function TodayTab({ s, onTraining }: { s: CoachState; onTraining: () => void }) {
  const { ar, l } = useL();
  const [swap, setSwap] = useState<Slot | null>(null);
  const [outside, setOutside] = useState(false);
  const today = isoDay();
  const weekday = new Date().getDay();
  const day = s.week[weekday];
  const t = targetsOf(s);
  const eaten = s.eaten[today] ?? {};
  const now = eatenOn(s, today);
  const meals = mealsToday(s, today, weekday);
  const skipped = s.fix?.date === today ? s.fix.skipped : [];
  const extras = (s.extras?.[today] ?? []).reduce((n, x) => n + x.n, 0);
  const session = s.training.sessions.find((x) => x.weekday === weekday);
  const doneSets = session ? session.items.filter((i) => s.workouts.some((w) => w.date === today && w.exerciseId === i.id && w.sets.some((q) => q.reps > 0))).length : 0;
  const cups = s.water[today] ?? 0;
  const goalCups = Math.round(t.waterL / CUP);
  const left = Math.round(day.target.kcal - now.kcal);

  const toggle = (slot: Slot) => update((o) => {
    const d = { ...(o.eaten[today] ?? {}) };
    if (d[slot]) delete d[slot];
    else {
      const m = mealsToday(o, today, weekday).find((x) => x.slot === slot);
      if (m) { const q = mealMacros(m); d[slot] = [q.kcal, q.protein, q.carbs, q.fat].map((v) => Math.round(v)) as [number, number, number, number]; }
    }
    return { eaten: { ...o.eaten, [today]: d } };
  });
  const skip = (slot: Slot) => changeToday(today, weekday, { skipped: skipped.includes(slot) ? skipped.filter((x) => x !== slot) : [...skipped, slot] });
  const water = (d: number) => update((o) => ({ water: { ...o.water, [today]: Math.max(0, Math.min(40, (o.water[today] ?? 0) + d)) } }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div>
        <Card>
          <div className="flex items-center gap-6 sm:gap-8">
            <Rings rings={[
              { name: l('Food', 'الأكل'), value: now.kcal, max: day.target.kcal, color: 'text-terracotta-500' },
              ...(session ? [{ name: l('Training', 'التمرين'), value: doneSets, max: session.items.length, color: 'text-sage-600' }] : []),
              { name: l('Water', 'الماء'), value: cups, max: goalCups, color: 'text-gold-500' },
            ]} />
            <div className="min-w-0">
              <p className="text-[15px] text-ink-500">{left >= 0 ? l('Left today', 'بقي لك اليوم') : l('Over today', 'زدت اليوم')}</p>
              <p className="text-[2.75rem] font-semibold tabular-nums leading-tight text-ink-900">{Math.abs(left)}<span className="ms-1.5 text-base font-normal text-ink-500">{l('kcal', 'سعرة')}</span></p>
              <ul className="mt-2 space-y-0.5 text-[14px] tabular-nums text-ink-600">
                <Key color="bg-terracotta-500">{l(`Food ${Math.round(now.kcal)} of ${day.target.kcal}`, `الأكل ${Math.round(now.kcal)} من ${day.target.kcal}`)}</Key>
                {session && <Key color="bg-sage-600">{l(`Training ${doneSets} of ${session.items.length}`, `التمرين ${doneSets} من ${session.items.length}`)}</Key>}
                <Key color="bg-gold-500">{l(`Water ${cups} of ${goalCups}`, `الماء ${cups} من ${goalCups}`)}</Key>
              </ul>
            </div>
          </div>
          <div className="mt-6"><MacroBars now={now} target={day.target} /></div>
        </Card>
        <button type="button" onClick={() => setOutside(true)} className="mt-4 flex min-h-[56px] w-full items-center gap-4 border border-ink-100 px-5 text-start text-[16px] font-medium hover:border-ink-500">
          <Utensils aria-hidden className="h-5 w-5 flex-none text-ink-500" strokeWidth={1.7} />
          <span className="flex-1">{l('Ate something outside the plan?', 'أكلت شيئًا خارج الخطة؟')}</span>
          {extras > 0 ? <span className="grid h-6 min-w-6 place-items-center bg-sage-600 px-1.5 text-[13px] font-semibold tabular-nums text-white">{extras}</span> : <Plus aria-hidden className="h-5 w-5 flex-none text-sage-600" />}
        </button>
        <Link to="/scan" className="flex min-h-[56px] w-full items-center gap-4 border border-t-0 border-ink-100 px-5 text-[16px] font-medium hover:bg-cream-100">
          <Camera aria-hidden className="h-5 w-5 flex-none text-ink-500" strokeWidth={1.7} />
          <span className="flex-1">{l('Photograph your plate and we count it', 'صوّر طبقك ونحسب سعراته')}</span>
          <ArrowRight aria-hidden className="rtl-flip h-5 w-5 flex-none text-sage-600" />
        </Link>
        <div className="mt-1">
          {inOrder(meals, s.profile.ramadan).map((m) => (
            <MealRow key={m.slot} meal={m} ramadan={s.profile.ramadan} eaten={!!eaten[m.slot]} skipped={skipped.includes(m.slot)}
              onEat={() => toggle(m.slot)} onSwap={eaten[m.slot] ? undefined : () => setSwap(m.slot)} onSkip={eaten[m.slot] ? undefined : () => skip(m.slot)} />
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {session && (
          <Card>
            <Heading>{session.name[ar ? 1 : 0]}</Heading>
            <p className="-mt-2 mb-4 text-[15px] leading-relaxed text-ink-600">
              {l(`${session.items.length} exercises, about ${session.minutes} minutes. `, `${session.items.length} تمارين، نحو ${session.minutes} دقيقة. `)}
              {[...new Set(session.items.flatMap((i) => EXERCISE_BY_ID.get(i.id)?.main ?? []))].map((m) => MUSCLES[m][ar ? 1 : 0]).join(ar ? '، ' : ', ')}
            </p>
            <Bar value={doneSets} max={session.items.length} />
            <button type="button" onClick={onTraining} className="mt-5 flex h-12 w-full items-center justify-center gap-2 bg-sage-600 text-[15px] font-semibold text-white hover:bg-sage-700">
              {doneSets === 0 ? l('Start training', 'ابدأ التمرين') : doneSets >= session.items.length ? l('Review training', 'راجع التمرين') : l('Continue training', 'أكمل التمرين')}
              <ArrowRight className="rtl-flip h-4 w-4" />
            </button>
          </Card>
        )}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">{l('Water', 'الماء')}</h2>
              <p className="mt-1 text-[15px] tabular-nums text-ink-500">{l(`${cups} of ${goalCups} cups`, `${cups} من ${goalCups} كوبًا`)}</p>
            </div>
            <div className="flex">
              <button type="button" onClick={() => water(-1)} disabled={!cups} aria-label={l('Remove a cup', 'أنقص كوبًا')} className="grid h-12 w-12 place-items-center border border-ink-200 disabled:opacity-40"><Minus className="h-4 w-4" /></button>
              <button type="button" onClick={() => water(1)} aria-label={l('Add a cup', 'أضف كوبًا')} className="grid h-12 w-12 place-items-center border border-s-0 border-ink-200"><Plus className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="mt-4"><Bar value={cups} max={goalCups} /></div>
        </Card>
      </div>
      {outside && <OutsideSheet s={s} today={today} weekday={weekday} onClose={() => setOutside(false)} />}
      {swap && <SwapSheet s={s} weekday={weekday} slot={swap} onClose={() => setSwap(null)} />}
    </div>
  );
}
