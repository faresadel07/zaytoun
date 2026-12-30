import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, FileDown, Play, RefreshCw } from 'lucide-react';
import AccountHint from '../../components/AccountHint';
import RecipeImage from '../../components/RecipeImage';
import { UNWANTED, WITHOUT } from '../diet';
import { EXERCISE_BY_ID } from '../exercises';
import { dayGroups, dayMacros, mealMacros, recipeById, repeats } from '../meals';
import { refreshWeek, setFoodRules, targetsOf, type CoachState } from '../store';
import type { Session } from '../training';
import type { Allergen, Slot, Unwanted } from '../types';
import ExerciseMotion from './ExerciseMotion';
import ExerciseSheet, { type ExerciseView } from './ExerciseSheet';
import { ALLERGENS, DAYS, inOrder, mealTitle, slotName, useL } from './helpers';
import { Segments } from './parts';
import { planStory } from '../story';
import { StepBody } from './Building';
import Cost from './Cost';
import OutsideDishes from './OutsideDishes';
import SwapSheet from './SwapSheet';

/** The whole plan on one page, to change before it is kept or downloaded. */
export default function Review({ s, onStart, onFile, onReplay }: { s: CoachState; onStart: () => void; onFile: () => void; onReplay: () => void }) {
  const { ar, l } = useL();
  const k = ar ? 1 : 0;
  const [view, setView] = useState<'food' | 'training'>('food');
  const [swap, setSwap] = useState<{ weekday: number; slot: Slot } | null>(null);
  const [move, setMove] = useState<{ session: Session; id: string; view: ExerciseView } | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const t = targetsOf(s);
  const { avoid, without = [] } = s.profile;
  const trains = s.training.sessions.length > 0;

  const say = (text: string) => { setNote(text); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(''), 5000); };
  /** Runs after the pressed state is on screen, because planning takes a moment. */
  const work = (job: () => void) => { setBusy(true); window.setTimeout(() => { job(); setBusy(false); }, 40); };
  const rule = (next: { avoid: Allergen[]; without: Unwanted[] }, added: boolean) => work(() => {
    const n = setFoodRules(next);
    if (n === null) say(l('Too few meals are left with this one, so we kept your plan as it was.', 'لا يبقى مع هذا الاستبعاد وجبات كافية، فأبقينا خطتك كما هي.'));
    else if (n) say(l(`We changed ${n} ${n === 1 ? 'meal' : 'meals'}. The rest stayed.`, `بدّلنا ${n === 1 ? 'وجبة واحدة' : n === 2 ? 'وجبتين' : n < 11 ? `${n} وجبات` : `${n} وجبة`}، والباقي كما هو.`));
    else say(added ? l('Your plan already had none of it.', 'خطتك خالية منه أصلًا.') : l('It can appear in new meals again.', 'صار ممكنًا أن يظهر في الوجبات الجديدة.'));
  });
  const flip = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const chips = [
    ...ALLERGENS.map((a) => ({ id: a.value as string, label: a.label[k], on: avoid.includes(a.value), act: () => rule({ avoid: flip(avoid, a.value), without }, !avoid.includes(a.value)) })),
    ...UNWANTED.map((w) => ({ id: w as string, label: ar ? WITHOUT[w].ar : WITHOUT[w].en, on: without.includes(w), act: () => rule({ avoid, without: flip(without, w) }, !without.includes(w)) })),
  ];

  return (
    <div className="coach-screen container-wide pb-36 pt-6 md:pt-10">
      <h1 className="text-[1.75rem] font-semibold leading-tight md:text-4xl">{trains ? l('Your two schedules are ready', 'جدولاك جاهزان') : l('Your schedule is ready', 'جدولك جاهز')}</h1>
      <p className="mt-2 max-w-[60ch] text-[16px] leading-relaxed text-ink-500">
        {l(`About ${t.average.kcal} kcal and ${t.average.protein} g protein a day. Tap anything you do not like to change it, then download the file.`, `نحو ${t.average.kcal} سعرة و${t.average.protein} غ بروتين في اليوم. اضغط على أي شيء لا يعجبك لتبدّله، ثم نزّل الملف.`)}
      </p>

      <button type="button" onClick={onReplay} className="mt-3 inline-flex h-11 items-center gap-2 text-[15px] font-medium text-sage-600 hover:text-sage-700"><Play className="h-4 w-4" />{l('Watch how it was built', 'شاهد كيف بُنيت خطتك')}</button>

      {trains && <div className="mt-4 max-w-md"><Segments label={l('Schedule', 'الجدول')} value={view} onChange={setView} options={[{ value: 'food', label: l('Food', 'الأكل') }, { value: 'training', label: l('Training', 'التمرين') }]} /></div>}

      {view === 'food' ? (
        <div key="food" className="step-on">
          <Cost s={s} className="mt-6" />
          <section className="mt-8">
            <h2 className="text-lg font-semibold">{l('Leave something out?', 'تريد استبعاد شيء؟')}</h2>
            <p className="mt-1 text-[15px] leading-relaxed text-ink-500">{l('An allergy or a dislike. Only the meals that contain it change.', 'حساسية أو شيء لا تحبه. تتبدّل فقط الوجبات التي تحتويه.')}</p>
            <div className="hide-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
              {chips.map((c) => (
                <button key={c.id} type="button" aria-pressed={c.on} disabled={busy} onClick={c.act}
                  className={`h-11 flex-none border px-4 text-[15px] transition-colors ${c.on ? 'border-terracotta-500 bg-terracotta-50 font-medium text-ink-900' : 'border-ink-200 text-ink-700 hover:border-ink-500'}`}>
                  <span className={c.on ? 'line-through decoration-terracotta-500' : ''}>{c.label}</span>
                </button>
              ))}
            </div>
            <div className="flex min-h-[52px] items-center justify-between gap-4">
              <p role="status" className="text-[15px] leading-snug text-sage-600">{note}</p>
              <button type="button" disabled={busy} onClick={() => work(refreshWeek)} className="inline-flex h-11 flex-none items-center gap-2 text-[15px] font-medium text-ink-600 hover:text-ink-900"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />{repeats(s.profile) ? l('New meals', 'وجبات جديدة') : l('New week', 'أسبوع جديد')}</button>
            </div>
          </section>
          {dayGroups(s.week).map((same) => ({ d: same[0], days: same.length === 7 ? l('Every day', 'كل يوم') : same.map((x) => DAYS[x.weekday][k]).join(ar ? '، ' : ', '), kcal: [...new Set([Math.min, Math.max].map((f) => Math.round(f(...same.map((x) => dayMacros(x).kcal)))))].join(l(' to ', ' إلى ')) })).map(({ d, days, kcal }) => (
            <section key={d.weekday} className="border-t border-ink-100 py-5">
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-semibold">{days}</h2>
                <p className="flex-none text-[14px] tabular-nums text-ink-500">{kcal} {l('kcal', 'سعرة')}</p>
              </div>
              <ul className="hide-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:px-0">
                {inOrder(d.meals, s.profile.ramadan).map((m) => {
                  const r = recipeById(m.recipeId);
                  return r && (
                    <li key={m.slot} className="w-[38vw] max-w-[170px] flex-none snap-start md:w-auto md:max-w-none">
                      <button type="button" onClick={() => setSwap({ weekday: d.weekday, slot: m.slot })} aria-label={l(`Change ${mealTitle(m, ar)}`, `بدّل ${mealTitle(m, ar)}`)} className="group block w-full text-start">
                        <span className="relative block aspect-square overflow-hidden bg-cream-200">
                          <RecipeImage key={r.id} src={r.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                          <span className="absolute bottom-0 end-0 grid h-9 w-9 place-items-center bg-cream-50 text-ink-700"><RefreshCw className="h-4 w-4" /></span>
                        </span>
                        <span className="mt-2 block text-[13px] text-ink-500">{slotName(m.slot, l, s.profile.ramadan)}</span>
                        <span className="line-clamp-2 text-[15px] font-medium leading-snug text-ink-900">{mealTitle(m, ar)}</span>
                        <span className="mt-0.5 block text-[13px] tabular-nums text-ink-500">{Math.round(mealMacros(m).kcal)} {l('kcal', 'سعرة')}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <OutsideDishes profile={s.profile} />
        </div>
      ) : (
        <div key="training" className="step-on mt-4 md:columns-2 md:gap-12">
          {s.training.sessions.map((x) => (
            <section key={x.weekday} className="break-inside-avoid py-5">
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-semibold">{DAYS[x.weekday][k]}{ar ? '، ' : ', '}{x.name[k]}</h2>
                <p className="flex-none text-[14px] tabular-nums text-ink-500">{l(`${x.minutes} min`, `${x.minutes} دقيقة`)}</p>
              </div>
              <ul className="border-t border-ink-100">
                {x.items.map((i) => {
                  const e = EXERCISE_BY_ID.get(i.id);
                  return e && (
                    <li key={i.id} className="flex items-center border-b border-ink-100">
                      <button type="button" onClick={() => setMove({ session: x, id: i.id, view: 'how' })} className="flex min-w-0 flex-1 items-center gap-4 py-3 text-start">
                        <ExerciseMotion id={i.id} className="h-[84px] w-28 flex-none" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[16px] font-medium leading-snug">{ar ? e.ar : e.en}</span>
                          <bdi dir="ltr" className="mt-0.5 block text-[14px] tabular-nums text-ink-500 rtl:text-right">{i.sets} × {i.low}-{i.high}</bdi>
                          <span className="mt-0.5 block text-[14px] leading-snug text-ink-500">{ar ? e.cueAr : e.cueEn}</span>
                          <span className="mt-1 block text-[14px] font-medium text-sage-600">{l('How to do it', 'طريقة الأداء')}</span>
                        </span>
                      </button>
                      <button type="button" onClick={() => setMove({ session: x, id: i.id, view: 'swap' })} aria-label={l(`Change ${e.en}`, `بدّل ${e.ar}`)} className="-me-3 grid h-12 w-12 flex-none place-items-center text-ink-500 hover:text-ink-900"><RefreshCw aria-hidden className="h-4 w-4" /></button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <AccountHint to="/plan" className="mt-8" title={['Keep this plan', 'احفظ هذه الخطة']} text={['Sign in and open it on your phone and your laptop. If you change your phone, it is still there.', 'ادخل بحسابك فتفتحها من هاتفك وحاسوبك، وتبقى لك حتى لو غيّرت هاتفك.']} />

      <details className="group mt-6 border-y border-ink-100">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold [&::-webkit-details-marker]:hidden">{l('How this plan was built', 'كيف بُنيت هذه الخطة')}<ChevronDown className="h-5 w-5 flex-none text-ink-400 transition-transform group-open:rotate-180" /></summary>
        <ol className="space-y-5 pb-6">{planStory(s, ar).map((x) => <li key={x.id}><h3 className="text-[16px] font-semibold">{x.title}</h3><StepBody step={x} /></li>)}</ol>
      </details>

      <div className="glass fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl gap-3 px-5 py-3">
          <button type="button" onClick={onFile} className="flex h-[52px] flex-1 items-center justify-center gap-2 bg-sage-600 text-[16px] font-semibold text-white hover:bg-sage-700"><FileDown className="h-5 w-5" />{l('Download PDF', 'نزّل ملف PDF')}</button>
          <button type="button" onClick={onStart} className="flex h-[52px] items-center gap-2 border border-ink-200 px-5 text-[16px] font-medium hover:border-ink-900">{l('Start', 'ابدأ')}<ArrowRight className="rtl-flip h-4 w-4" /></button>
        </div>
      </div>
      {swap && <SwapSheet s={s} {...swap} onClose={() => setSwap(null)} />}
      {move && <ExerciseSheet s={s} {...move} onClose={() => setMove(null)} />}
    </div>
  );
}
