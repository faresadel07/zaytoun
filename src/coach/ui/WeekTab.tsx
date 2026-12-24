import { useState } from 'react';
import { Dumbbell, FileDown, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { accuracy, dayMacros } from '../meals';
import { refreshWeek, update, type CoachState } from '../store';
import type { Slot } from '../types';
import { DAYS, inOrder, useL } from './helpers';
import MealRow from './MealRow';
import { Card, MacroBars } from './parts';
import SwapSheet from './SwapSheet';

export default function WeekTab({ s, onReview, onFile }: { s: CoachState; onReview: () => void; onFile: () => void }) {
  const { ar, l } = useL();
  const today = new Date().getDay();
  const [w, setW] = useState(today);
  const [swap, setSwap] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const day = s.week[w];
  const total = dayMacros(day);
  const session = s.training.sessions.find((x) => x.weekday === w);
  const lock = (slot: Slot) => update((o) => ({ week: o.week.map((d, i) => (i === w ? { ...d, meals: d.meals.map((m) => (m.slot === slot ? { ...m, locked: !m.locked } : m)) } : d)) }));
  const renew = () => { setBusy(true); window.setTimeout(() => { refreshWeek(); setBusy(false); }, 40); };
  const action = 'inline-flex h-11 items-center gap-2 border border-ink-200 px-4 text-[15px] font-medium text-ink-900 hover:border-ink-900 disabled:opacity-60';

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        <button type="button" onClick={renew} disabled={busy} className={action}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />{l('New meals', 'وجبات جديدة')}</button>
        <button type="button" onClick={onFile} className={action}><FileDown className="h-4 w-4" />{l('Download PDF', 'نزّل PDF')}</button>
        <button type="button" onClick={onReview} className={action}><SlidersHorizontal className="h-4 w-4" />{l('Change the plan', 'عدّل الخطة')}</button>
      </div>
      <div className="grid grid-cols-7 border border-ink-100" role="tablist" aria-label={l('Days', 'الأيام')}>
        {DAYS.map((d, i) => {
          const name = d[ar ? 1 : 0];
          return (
            <button key={d[0]} type="button" role="tab" aria-selected={i === w} aria-label={name} onClick={() => setW(i)}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 border-e border-ink-100 text-[13px] last:border-e-0 sm:text-[15px] ${i === w ? 'bg-ink-900 text-cream-50 dark:bg-cream-50 dark:text-ink-900' : 'text-ink-700 hover:bg-cream-100'}`}>
              <span className={i === today ? 'font-bold' : ''}><span className="sm:hidden">{ar ? name.replace(/^ال/, '').slice(0, 5) : name.slice(0, 3)}</span><span className="hidden sm:inline">{name}</span></span>
              <Dumbbell aria-hidden className={`h-3.5 w-3.5 ${s.training.sessions.some((x) => x.weekday === i) ? 'opacity-70' : 'opacity-0'}`} />
            </button>
          );
        })}
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="-mt-5">
          {inOrder(day.meals, s.profile.ramadan).map((m) => <MealRow key={m.slot} meal={m} ramadan={s.profile.ramadan} onSwap={() => setSwap(m.slot)} onLock={() => lock(m.slot)} />)}
        </div>
        <Card>
          <h2 className="text-xl font-semibold">{DAYS[w][ar ? 1 : 0]}</h2>
          <p className="mb-5 mt-1 text-[15px] tabular-nums leading-relaxed text-ink-500">
            {l(`${Math.round(total.kcal)} kcal planned, target ${day.target.kcal}. Matches your numbers by ${accuracy(day)}%.`, `${Math.round(total.kcal)} سعرة في الخطة، والهدف ${day.target.kcal}. تطابق أرقامك بنسبة ${accuracy(day)}%.`)}
          </p>
          <MacroBars now={total} target={day.target} />
          {s.profile.trainDays > 0 && (
            <p className="mt-6 border-t border-ink-100 pt-4 text-[15px] leading-relaxed text-ink-600">
              {session
                ? l(`${session.name[0]}, ${session.minutes} minutes. More carbohydrate today to fuel it.`, `${session.name[1]}، ${session.minutes} دقيقة. الكربوهيدرات أعلى اليوم لتغذية التمرين.`)
                : l('Rest day. A little less carbohydrate, the same protein.', 'يوم راحة. كربوهيدرات أقل قليلًا والبروتين نفسه.')}
            </p>
          )}
        </Card>
      </div>
      {swap && <SwapSheet s={s} weekday={w} slot={swap} onClose={() => setSwap(null)} />}
    </div>
  );
}
