import { useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { mealMacros } from '../meals';
import { isoDay } from '../progress';
import { targetsOf, update, type CoachState } from '../store';
import { MUSCLES, EXERCISE_BY_ID } from '../exercises';
import { ZERO, type Macros, type Slot } from '../types';
import { inOrder, useL } from './helpers';
import MealRow from './MealRow';
import { Bar, Card, Heading, MacroBars } from './parts';
import SwapSheet from './SwapSheet';

const CUP = 0.25;

export default function TodayTab({ s, onTraining }: { s: CoachState; onTraining: () => void }) {
  const { ar, l } = useL();
  const [swap, setSwap] = useState<Slot | null>(null);
  const today = isoDay();
  const weekday = new Date().getDay();
  const day = s.week[weekday];
  const t = targetsOf(s);
  const eaten = s.eaten[today] ?? {};
  const now = Object.values(eaten).reduce<Macros>((a, m) => (m ? { kcal: a.kcal + m[0], protein: a.protein + m[1], carbs: a.carbs + m[2], fat: a.fat + m[3] } : a), ZERO);
  const session = s.training.sessions.find((x) => x.weekday === weekday);
  const doneSets = session ? session.items.filter((i) => s.workouts.some((w) => w.date === today && w.exerciseId === i.id && w.sets.some((q) => q.reps > 0))).length : 0;
  const cups = s.water[today] ?? 0;
  const goalCups = Math.round(t.waterL / CUP);
  const left = Math.round(day.target.kcal - now.kcal);

  const toggle = (slot: Slot) => update((o) => {
    const d = { ...(o.eaten[today] ?? {}) };
    if (d[slot]) delete d[slot];
    else {
      const m = o.week[weekday].meals.find((x) => x.slot === slot);
      if (m) { const q = mealMacros(m); d[slot] = [q.kcal, q.protein, q.carbs, q.fat].map((v) => Math.round(v)) as [number, number, number, number]; }
    }
    return { eaten: { ...o.eaten, [today]: d } };
  });
  const water = (d: number) => update((o) => ({ water: { ...o.water, [today]: Math.max(0, Math.min(40, (o.water[today] ?? 0) + d)) } }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div>
        <Card>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-[15px] text-ink-500">{left >= 0 ? l('Left today', 'بقي لك اليوم') : l('Over today', 'زدت اليوم')}</p>
              <p className="text-5xl font-semibold tabular-nums leading-tight text-ink-900">{Math.abs(left)}<span className="ms-2 text-lg font-normal text-ink-500">{l('kcal', 'سعرة')}</span></p>
            </div>
            <p className="text-end text-[14px] tabular-nums leading-relaxed text-ink-500">
              {l(`${Math.round(now.kcal)} of ${day.target.kcal}`, `${Math.round(now.kcal)} من ${day.target.kcal}`)}
              <br />{s.profile.trainDays > 0 && (session ? l('Training day', 'يوم تمرين') : l('Rest day', 'يوم راحة'))}
            </p>
          </div>
          <Bar value={now.kcal} max={day.target.kcal} color="bg-ink-900" />
          <div className="mt-6"><MacroBars now={now} target={day.target} /></div>
        </Card>
        <div className="mt-4">
          {inOrder(day.meals, s.profile.ramadan).map((m) => (
            <MealRow key={m.slot} meal={m} ramadan={s.profile.ramadan} eaten={!!eaten[m.slot]} onEat={() => toggle(m.slot)} onSwap={eaten[m.slot] ? undefined : () => setSwap(m.slot)} />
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
      {swap && <SwapSheet s={s} weekday={weekday} slot={swap} onClose={() => setSwap(null)} />}
    </div>
  );
}
