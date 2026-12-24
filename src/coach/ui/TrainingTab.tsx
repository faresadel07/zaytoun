import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, RefreshCw, Timer } from 'lucide-react';
import { EXERCISE_BY_ID, MUSCLES, exercisePhoto, type Muscle } from '../exercises';
import { isoDay } from '../progress';
import { blockWeekOf, lastSets, update, type CoachState } from '../store';
import { blockWeek, exerciseSwaps, nextLoad, setsInWeek, weeklyVolume, type PlannedExercise, type Session, type SetLog } from '../training';
import { DAYS, useL } from './helpers';
import { Sheet } from '../../components/Sheet';
import { Bar, Card, Heading } from './parts';

function RestTimer({ until, onEnd }: { until: number; onEnd: () => void }) {
  const { l } = useL();
  const [left, setLeft] = useState(() => Math.ceil((until - Date.now()) / 1000));
  useEffect(() => {
    const id = window.setInterval(() => {
      const n = Math.ceil((until - Date.now()) / 1000);
      setLeft(n);
      if (n <= 0) { window.clearInterval(id); navigator.vibrate?.(200); onEnd(); }
    }, 250);
    return () => window.clearInterval(id);
  }, [until, onEnd]);
  const n = Math.max(0, left);
  return (
    <div role="timer" className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 flex items-center justify-between bg-ink-900 px-5 py-3 text-white dark:bg-ink-700 md:inset-x-auto md:bottom-6 md:end-6 md:w-80">
      <span className="flex items-center gap-2 text-[15px]"><Timer className="h-4 w-4" />{l('Rest', 'راحة')}</span>
      <span className="text-2xl font-semibold tabular-nums">{Math.floor(n / 60)}:{String(n % 60).padStart(2, '0')}</span>
      <button type="button" onClick={onEnd} className="h-11 px-2 text-[15px] font-medium">{l('Skip', 'تخطَّ')}</button>
    </div>
  );
}

function ExerciseCard({ s, session, item, week, onRest }: { s: CoachState; session: Session; item: PlannedExercise; week: 1 | 2 | 3 | 4; onRest: (sec: number) => void }) {
  const { ar, l } = useL();
  const [swap, setSwap] = useState(false);
  const e = EXERCISE_BY_ID.get(item.id)!;
  const today = isoDay();
  const count = setsInWeek(item.sets, week);
  const log = s.workouts.find((w) => w.date === today && w.exerciseId === item.id);
  const last = lastSets(s, item.id, today);
  const advice = last && week !== 4 ? nextLoad(item, last.sets) : null;
  const rows = Math.max(count, log?.sets.length ?? 0);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const weighted = e.jump > 0;
  const unit = e.timed ? l('seconds', 'ثانية') : l('reps', 'عدّة');

  const val = (i: number, k: keyof SetLog) => {
    const d = draft[`${i}${k}`];
    if (d !== undefined) return d;
    const x = log?.sets[i]?.[k];
    return x ? String(x) : '';
  };
  const suggested = (k: keyof SetLog) => (k === 'kg' ? advice?.kg ?? (last ? Math.max(...last.sets.map((x) => x.kg)) : 0) : advice?.reps ?? item.low);
  const read = (i: number, k: keyof SetLog) => { const n = Number(val(i, k)); return val(i, k) && Number.isFinite(n) ? Math.min(k === 'kg' ? 500 : 300, n) : suggested(k); };
  const isDone = (i: number) => (log?.sets[i]?.reps ?? 0) > 0;

  const save = (i: number) => {
    const on = !isDone(i);
    update((o) => {
      const old = o.workouts.find((w) => w.date === today && w.exerciseId === item.id);
      const sets: SetLog[] = Array.from({ length: Math.max(rows, i + 1) }, (_, j) => old?.sets[j] ?? { kg: 0, reps: 0 });
      sets[i] = on ? { kg: weighted ? read(i, 'kg') : 0, reps: read(i, 'reps') } : { kg: 0, reps: 0 };
      return { workouts: [...o.workouts.filter((w) => w !== old), { date: today, exerciseId: item.id, sets }] };
    });
    setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => !k.startsWith(String(i)))));
    if (on) onRest(item.restSec);
  };
  const replace = (id: string) => {
    const next = EXERCISE_BY_ID.get(id)!;
    update((o) => {
      const sessions = o.training.sessions.map((x) => (x.weekday !== session.weekday ? x : { ...x, items: x.items.map((q) => (q.id === item.id
        ? { ...q, id, ...(next.timed ? { low: 30, high: 60 } : next.jump === 0 ? { low: 8, high: 20 } : e.timed || e.jump === 0 ? { low: 8, high: 12 } : {}) } : q)) }));
      return { training: { ...o.training, sessions, volume: weeklyVolume(sessions) } };
    });
    setSwap(false);
  };
  const num = (v: string) => v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٫]/g, '.').replace(/[^\d.]/g, '').slice(0, 5);

  return (
    <article className="border-b border-ink-100 py-6">
      <div className="grid grid-cols-[104px_1fr] gap-4 sm:grid-cols-[168px_1fr]">
        <div className="relative aspect-square overflow-hidden bg-white">
          <img src={exercisePhoto(e.id)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <img src={exercisePhoto(e.id, 1)} alt="" loading="lazy" className="coach-frame absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold leading-snug">{ar ? e.ar : e.en}</h3>
          <p className="mt-1 text-[15px] tabular-nums text-ink-600">
            {l(`${count} sets of ${item.low} to ${item.high} ${unit}, rest ${item.restSec} s`, `${count} مجموعات، من ${item.low} إلى ${item.high} ${unit}، وراحة ${item.restSec} ثانية`)}
          </p>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-500">{ar ? e.cueAr : e.cueEn}</p>
          <button type="button" onClick={() => setSwap(true)} className="mt-1 inline-flex h-11 items-center gap-2 text-[14px] font-medium text-ink-600 hover:text-ink-900"><RefreshCw className="h-4 w-4" />{l('Swap', 'بدّل')}</button>
        </div>
      </div>

      {last && (
        <p className="mt-2 border-s-2 border-sage-600 ps-3 text-[14px] leading-relaxed text-ink-700">
          {l('Last time: ', 'آخر مرة: ')}<bdi dir="ltr" className="tabular-nums">{last.sets.filter((x) => x.reps).map((x) => (x.kg ? `${x.kg}×${x.reps}` : x.reps)).join(', ')}</bdi>
          {advice && <>{'. '}{
            advice.kind === 'up' && advice.kg > 0 ? l(`You filled the range, so go up to ${advice.kg} kg.`, `أكملت المدى كاملًا، فارفع إلى ${advice.kg} كغ.`)
              : advice.kind === 'down' ? l(`Drop to ${advice.kg} kg and get the full range.`, `انزل إلى ${advice.kg} كغ وأكمل المدى.`)
                : l(`Aim for ${advice.reps} ${unit} on every set.`, `استهدف ${advice.reps} ${unit} في كل مجموعة.`)}</>}
        </p>
      )}

      <div className="mt-4 space-y-2">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-7 flex-none text-[15px] tabular-nums text-ink-500">{i + 1}</span>
            {(weighted ? (['kg', 'reps'] as const) : (['reps'] as const)).map((k) => (
              <label key={k} className="flex h-12 min-w-0 flex-1 items-center border border-ink-200 focus-within:border-sage-600">
                <span className="sr-only">{k === 'kg' ? l(`Set ${i + 1} weight`, `وزن المجموعة ${i + 1}`) : l(`Set ${i + 1} ${unit}`, `المجموعة ${i + 1}، ${unit}`)}</span>
                <input inputMode="decimal" dir="ltr" value={val(i, k)} disabled={isDone(i)} placeholder={suggested(k) ? String(suggested(k)) : '0'}
                  onChange={(ev) => setDraft((d) => ({ ...d, [`${i}${k}`]: num(ev.target.value) }))}
                  className="h-full w-full min-w-0 bg-transparent px-3 text-lg tabular-nums outline-none placeholder:text-ink-300 disabled:text-ink-500 rtl:text-right" />
                <span className="flex-none pe-3 text-[13px] text-ink-500">{k === 'kg' ? l('kg', 'كغ') : unit}</span>
              </label>
            ))}
            <button type="button" onClick={() => save(i)} aria-pressed={isDone(i)} aria-label={l(`Set ${i + 1} done`, `أنهيت المجموعة ${i + 1}`)}
              className={`grid h-12 w-12 flex-none place-items-center border ${isDone(i) ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-300 text-ink-300 hover:border-sage-600'}`}><Check className="h-5 w-5" strokeWidth={2.5} /></button>
          </div>
        ))}
      </div>
      {swap && (
        <Sheet title={l('Swap this exercise', 'بدّل هذا التمرين')} onClose={() => setSwap(false)}>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {exerciseSwaps(s.profile, session, item.id).map((x) => (
              <li key={x.id}><button type="button" onClick={() => replace(x.id)} className="block w-full text-start">
                <img src={exercisePhoto(x.id)} alt="" loading="lazy" className="aspect-[4/3] w-full bg-white object-cover" />
                <span className="mt-2 block text-[15px] font-semibold leading-snug">{ar ? x.ar : x.en}</span>
              </button></li>
            ))}
          </ul>
          {exerciseSwaps(s.profile, session, item.id).length === 0 && <p className="text-ink-600">{l('This is the only move that suits your equipment and limits.', 'هذا هو التمرين الوحيد المناسب لأدواتك وحالتك.')}</p>}
        </Sheet>
      )}
    </article>
  );
}

export default function TrainingTab({ s }: { s: CoachState }) {
  const { ar, l } = useL();
  const today = new Date().getDay();
  const { sessions, volume, target } = s.training;
  const next = sessions.find((x) => x.weekday >= today) ?? sessions[0];
  const [day, setDay] = useState(next?.weekday ?? 0);
  const [rest, setRest] = useState<number | null>(null);
  const week = blockWeekOf(s.blockStart, isoDay());
  const session = sessions.find((x) => x.weekday === day) ?? next;
  const row = useRef<HTMLDivElement>(null);
  // On a phone the row scrolls sideways: keep the chosen day in view without moving the page.
  useEffect(() => {
    const box = row.current, chip = box?.querySelector('[aria-selected="true"]');
    if (!box || !chip) return;
    const a = box.getBoundingClientRect(), b = chip.getBoundingClientRect();
    if (b.left < a.left || b.right > a.right) box.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2 });
  }, [day]);
  if (!session) {
    return <Card><Heading>{l('No training in your plan', 'لا يوجد تمرين في خطتك')}</Heading><p className="text-ink-600">{l('Add training days from your settings and your food will adjust with them.', 'أضف أيام تمرين من الإعدادات، وسيتغير أكلك معها.')}</p></Card>;
  }
  const { rir } = blockWeek(week);
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div>
        <div ref={row} className="hide-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="tablist" aria-label={l('Sessions', 'الحصص')}>
          {sessions.map((x) => (
            <button key={x.weekday} type="button" role="tab" aria-selected={x === session} onClick={() => setDay(x.weekday)}
              className={`min-h-[56px] flex-none border px-4 text-start ${x === session ? 'border-ink-900 bg-ink-900 text-cream-50 dark:bg-cream-50 dark:text-ink-900' : 'border-ink-200 text-ink-700 hover:border-ink-500'}`}>
              <span className="block text-[13px] opacity-75">{DAYS[x.weekday][ar ? 1 : 0]}</span><span className="block text-[15px] font-semibold">{x.name[ar ? 1 : 0]}</span>
            </button>
          ))}
        </div>
        <div className="mt-6 border-b border-ink-100 pb-5">
          <h2 className="text-2xl font-semibold">{session.name[ar ? 1 : 0]}</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-600">
            {week === 4
              ? l('Week 4 of 4, the lighter one. Fewer sets and easy effort, so you come back stronger.', 'الأسبوع 4 من 4، وهو الأخف. مجموعات أقل وجهد سهل لتعود أقوى.')
              : l(`Week ${week} of 4. Stop each set when you could still do ${rir} more.`, `الأسبوع ${week} من 4. أوقف كل مجموعة وأنت قادر على ${rir === 1 ? 'عدّة واحدة' : rir === 2 ? 'عدّتين' : `${rir} عدّات`} إضافية.`)}
            {' '}{l('Warm up with 5 easy minutes and one light set of the first exercise.', 'سخّن 5 دقائق ثم مجموعة خفيفة من أول تمرين.')}
          </p>
        </div>
        {session.items.map((i) => <ExerciseCard key={`${session.weekday}${i.id}`} s={s} session={session} item={i} week={week} onRest={(sec) => setRest(Date.now() + sec * 1000)} />)}
      </div>
      <Card>
        <details open className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between text-xl font-semibold">{l('Weekly sets per muscle', 'مجموعات كل عضلة أسبوعيًا')}<ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" /></summary>
          <p className="mb-5 mt-1 text-[14px] leading-relaxed text-ink-500">{l(`Target for your level: ${target[0]} to ${target[1]}. A muscle that helps counts as half a set.`, `المناسب لمستواك: من ${target[0]} إلى ${target[1]}. العضلة المساعدة تُحسب نصف مجموعة.`)}</p>
          <ul className="space-y-3">
            {(Object.keys(volume) as Muscle[]).map((m) => (
              <li key={m} className="grid grid-cols-[104px_1fr_32px] items-center gap-3 text-[14px]"><span className="text-ink-700">{MUSCLES[m][ar ? 1 : 0]}</span><Bar value={volume[m]} max={target[1]} /><span className="text-end tabular-nums text-ink-500">{volume[m]}</span></li>
            ))}
          </ul>
        </details>
      </Card>
      {rest !== null && <RestTimer key={rest} until={rest} onEnd={() => setRest(null)} />}
    </div>
  );
}
