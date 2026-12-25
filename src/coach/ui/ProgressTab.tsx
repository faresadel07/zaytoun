import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { EXERCISE_BY_ID } from '../exercises';
import { isoDay, trend } from '../progress';
import { LIMITS, learnedOf, targetsOf, update, type CoachState } from '../store';
import { planWeek } from '../meals';
import { computeTargets } from '../targets';
import { countAr } from '../shopping';
import { goalName, useL } from './helpers';
import { Card, Heading } from './parts';
import WeightChart from './WeightChart';

export default function ProgressTab({ s }: { s: CoachState }) {
  const { ar, l } = useL();
  const [text, setText] = useState('');
  const today = isoDay();
  const t = targetsOf(s);
  const learned = learnedOf(s);
  const weights = [...s.weights].sort((a, b) => a.date.localeCompare(b.date));
  const line = trend(weights);
  const kg = Number(text);
  const ok = text !== '' && kg >= LIMITS.weightKg[0] && kg <= LIMITS.weightKg[1];
  const save = () => {
    if (!ok) return;
    update((o) => ({ weights: [...o.weights.filter((w) => w.date !== today), { date: today, kg }] }));
    setText('');
  };
  // Moves the plan to the measured expenditure and the current weight.
  const apply = () => {
    if (!learned) return;
    update((o) => {
      const profile = { ...o.profile, weightKg: Math.round(line[line.length - 1] * 10) / 10 };
      return { profile, tdee: learned.tdee, bought: [], week: planWeek(profile, computeTargets(profile, learned.tdee), o.seed + 1, new Set(o.disliked), o.week) };
    });
  };
  const applied = learned && s.tdee !== undefined && Math.abs(s.tdee - learned.tdee) < 40;

  const best = new Map<string, { first: number; top: number; when: string; kg: boolean }>();
  for (const w of [...s.workouts].sort((a, b) => a.date.localeCompare(b.date))) {
    const e = EXERCISE_BY_ID.get(w.exerciseId);
    const top = Math.max(0, ...w.sets.filter((x) => x.reps > 0).map((x) => (e?.jump ? x.kg : x.reps)));
    if (!e || !top) continue;
    const old = best.get(w.exerciseId);
    if (!old) best.set(w.exerciseId, { first: top, top, when: w.date, kg: e.jump > 0 });
    else if (top > old.top) best.set(w.exerciseId, { ...old, top, when: w.date });
  }
  const trainedDays = new Set(s.workouts.filter((w) => w.sets.some((x) => x.reps > 0)).map((w) => w.date)).size;
  const eatenDays = Object.values(s.eaten).filter((d) => Object.keys(d).length >= 2).length;
  const change = line.length > 1 ? line[line.length - 1] - weights[0].kg : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
      <div className="space-y-6">
        <Card>
          <Heading note={l('Weigh in after waking up, three or more times a week. The trend line hides daily water changes.', 'زِن نفسك بعد الاستيقاظ ثلاث مرات أسبوعيًا أو أكثر. خط الاتجاه يخفي تغيرات الماء اليومية.')}>{l('Weight', 'الوزن')}</Heading>
          <form className="mb-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label className="flex h-12 min-w-0 flex-1 items-center border border-ink-200 focus-within:border-sage-600 sm:max-w-[220px]">
              <span className="sr-only">{l('Weight today in kilograms', 'وزن اليوم بالكيلوغرام')}</span>
              <input inputMode="decimal" dir="ltr" value={text} placeholder={String(weights.at(-1)?.kg ?? '')}
                onChange={(e) => setText(e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٫]/g, '.').replace(/[^\d.]/g, '').slice(0, 5))}
                className="h-full w-full min-w-0 bg-transparent px-3.5 text-lg tabular-nums outline-none placeholder:text-ink-300 rtl:text-right" />
              <span className="px-3 text-ink-500">{l('kg', 'كغ')}</span>
            </label>
            <button type="submit" disabled={!ok} className="h-12 bg-sage-600 px-6 text-[15px] font-semibold text-white hover:bg-sage-700 disabled:opacity-40">{l('Save', 'احفظ')}</button>
          </form>
          {weights.length > 1 ? <WeightChart weights={weights} /> : <p className="text-[15px] text-ink-500">{l('Your chart starts with the second weigh-in.', 'يبدأ الرسم من القراءة الثانية.')}</p>}
          {weights.length > 1 && (
            <details className="mt-4">
              <summary className="cursor-pointer py-2 text-[15px] font-medium text-ink-700">{l('All weigh-ins', 'كل القراءات')}</summary>
              <ul className="max-h-72 overflow-y-auto">
                {[...weights].reverse().map((w) => (
                  <li key={w.date} className="flex h-11 items-center justify-between border-b border-ink-100 text-[15px] tabular-nums">
                    <span className="text-ink-500">{w.date.split('-').reverse().map(Number).join('/')}</span>
                    <span className="flex items-center gap-2">{w.kg} {l('kg', 'كغ')}
                      <button type="button" aria-label={l('Delete', 'احذف')} onClick={() => update((o) => ({ weights: o.weights.filter((q) => q.date !== w.date) }))} className="grid h-11 w-11 place-items-center text-ink-400 hover:text-terracotta-600"><Trash2 className="h-4 w-4" /></button></span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Card>
        {best.size > 0 && (
          <Card>
            <Heading>{l('Your best lifts', 'أفضل أرقامك')}</Heading>
            <ul>
              {[...best].map(([id, b]) => (
                <li key={id} className="flex min-h-[48px] items-center justify-between gap-4 border-b border-ink-100 py-2 text-[15px] last:border-b-0">
                  <span>{EXERCISE_BY_ID.get(id)?.[ar ? 'ar' : 'en']}</span>
                  <span className="flex-none tabular-nums text-ink-600">{b.top} {b.kg ? l('kg', 'كغ') : l('reps', 'عدّة')}{b.top > b.first && <span className="ms-2 text-sage-600">+{Math.round((b.top - b.first) * 10) / 10}</span>}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
      <div className="space-y-6">
        <Card>
          <Heading>{l('What you really burn', 'استهلاكك الحقيقي')}</Heading>
          {learned ? (
            <>
              <p className="text-4xl font-semibold tabular-nums">{learned.tdee}<span className="ms-2 text-base font-normal text-ink-500">{l('kcal a day', 'سعرة يوميًا')}</span></p>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
                {l(`The formula said ${learned.formula}. Over ${learned.days} days your weight moved ${learned.perWeekKg} kg a week on ${learned.fromLog ? 'the' : 'a planned'} ${learned.eaten} kcal${learned.fromLog ? ' you logged' : ''}.`,
                  `المعادلة قدّرت ${learned.formula}. خلال ${learned.days} يومًا ${learned.perWeekKg < 0 ? 'نزل' : 'زاد'} وزنك ${Math.abs(learned.perWeekKg)} كغ أسبوعيًا على ${learned.eaten} سعرة ${learned.fromLog ? 'سجّلتها' : 'حسب الخطة'}.`)}
                {!learned.confident && ` ${l('More days will make this firmer.', 'أيام أكثر تزيد دقة الرقم.')}`}
              </p>
              {applied ? <p className="mt-4 text-[15px] font-medium text-sage-600">{l('Your plan uses this number.', 'خطتك تعتمد هذا الرقم.')}</p>
                : <button type="button" onClick={apply} className="mt-5 h-12 w-full bg-sage-600 text-[15px] font-semibold text-white hover:bg-sage-700">{l('Update my plan', 'حدّث خطتي')}</button>}
            </>
          ) : (
            <p className="text-[15px] leading-relaxed text-ink-600">{l(`For now we use the formula: ${t.tdee} kcal. After 10 days and 5 weigh-ins we measure it from your own body.`, `نعتمد الآن على المعادلة: ${t.tdee} سعرة. بعد 10 أيام و5 قراءات نقيسه من جسمك أنت.`)}</p>
          )}
        </Card>
        <Card>
          <Heading>{l('So far', 'حتى الآن')}</Heading>
          <dl className="space-y-3 text-[15px]">
            {([
              [l('Goal', 'الهدف'), goalName(t)[ar ? 1 : 0]],
              [l('Expected change', 'التغيّر المتوقع'), t.weeklyChangeKg ? l(`${t.weeklyChangeKg} kg a week`, `${Math.abs(t.weeklyChangeKg)} كغ أسبوعيًا ${t.weeklyChangeKg < 0 ? 'نزولًا' : 'صعودًا'}`) : l('None', 'ثبات')],
              [l('Change since you started', 'التغيّر منذ البداية'), `${Math.abs(change).toFixed(1)} ${l('kg', 'كغ')}${Math.abs(change) < 0.05 ? '' : change < 0 ? l(' down', ' نزولًا') : l(' up', ' صعودًا')}`],
              [l('Training days logged', 'أيام تمرين مسجلة'), ar ? !trainedDays ? 'لا يوجد بعد' : countAr(trainedDays, 'يوم واحد', 'يومان', 'أيام', 'يومًا') : String(trainedDays)],
              [l('Food days logged', 'أيام أكل مسجلة'), ar ? !eatenDays ? 'لا يوجد بعد' : countAr(eatenDays, 'يوم واحد', 'يومان', 'أيام', 'يومًا') : String(eatenDays)],
            ] as const).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-ink-500">{k}</dt><dd className="text-end font-medium tabular-nums">{v}</dd></div>)}
          </dl>
        </Card>
      </div>
    </div>
  );
}
