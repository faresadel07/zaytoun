import { useEffect, useMemo, useRef, useState } from 'react';
import { Brain, Calculator, CalendarPlus, Check, Dumbbell, ListChecks, Search, UserRound, X, type LucideIcon } from 'lucide-react';
import RecipeImage from '../../components/RecipeImage';
import { exercisePhoto } from '../exercises';
import { recipeById, scanRecipes } from '../meals';
import type { CoachState } from '../store';
import { planLog, type Act } from '../log';
import { planStory, type Step } from '../story';
import { useL } from './helpers';
import Stage from './Stage';
import { useOutside } from './useOutside';

/** How long each step is on screen, in milliseconds. */
const TIME: Record<string, number> = { read: 1800, energy: 3400, target: 2600, recipes: 7000, meals: 5600, training: 4200, check: 2600 };
const TICK = 70;
const ICON: Record<Act, LucideIcon> = { think: Brain, read: UserRound, sum: Calculator, search: Search, drop: X, keep: Check, place: CalendarPlus, train: Dumbbell, check: ListChecks };
const Dots = () => <span aria-hidden className="dots"><i>.</i><i>.</i><i>.</i></span>;

export function StepBody({ step }: { step: Step }) {
  return (
    <>
      {step.lines.map((x) => <p key={x} className="mt-1 text-[15px] leading-relaxed text-ink-500">{x}</p>)}
      {step.photos && (
        <div className="mt-3 grid max-w-md grid-cols-6 gap-1.5" aria-hidden>
          {step.photos.map((src) => <span key={src} className="relative block aspect-square overflow-hidden bg-cream-200"><RecipeImage src={src} alt="" className="absolute inset-0 h-full w-full object-cover" /></span>)}
        </div>
      )}
    </>
  );
}

/** After the last question: the plan being worked out, with the numbers and dishes it really used. */
export default function Building({ s, onDone }: { s: CoachState; onDone: () => void }) {
  const { ar, l } = useL();
  const steps = useMemo(() => planStory(s, ar), [s, ar]);
  const scan = useMemo(() => scanRecipes(s.profile, new Set(s.disliked)), [s]);
  const outside = useOutside(s.profile);
  const log = useMemo(() => planLog(s, scan, ar, outside), [s, scan, ar, outside]);
  const total = steps.reduce((n, x) => n + TIME[x.id], 0);
  const [t, setT] = useState(0);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
  const box = useRef<HTMLOListElement>(null);
  const finished = t >= total;

  useEffect(() => {
    const start = performance.now();
    const id = window.setInterval(() => {
      const gone = performance.now() - start;
      setT(Math.min(gone, total));
      if (gone >= total) window.clearInterval(id);
    }, TICK);
    return () => window.clearInterval(id);
  }, [total]);
  useEffect(() => {
    if (!finished) return;
    const id = window.setTimeout(onDone, 1500);
    return () => window.clearTimeout(id);
  }, [finished, onDone]);
  // Photos of the plan first, then enough others to look through.
  useEffect(() => {
    let live = true;
    const got = new Set<string>();
    const own = [...s.week.flatMap((d) => d.meals.map((m) => recipeById(m.recipeId)?.image ?? '')), ...s.training.sessions.flatMap((x) => x.items.map((i) => exercisePhoto(i.id)))];
    const more = scan.filter((_, i) => i % 6 === 0).map((r) => r.recipe.image);
    const queue = [...new Set([...own, ...more])].filter(Boolean);
    const next = () => {
      const src = queue.shift();
      if (!src || !live) return;
      const img = new Image();
      img.onload = () => { got.add(src); if (live) setLoaded(new Set(got)); next(); };
      img.onerror = next;
      img.src = src;
    };
    for (let i = 0; i < 6; i++) next();
    return () => { live = false; };
  }, [s, scan]);

  const from = steps.map((_, i) => steps.slice(0, i).reduce((n, x) => n + TIME[x.id], 0));
  const at = finished ? steps.length - 1 : from.findLastIndex((f) => t >= f);
  const step = steps[at];
  const x = Math.min(1, (t - from[at]) / TIME[step.id]);
  // Lines come evenly through their step, the first one at once.
  const rows = steps.slice(0, at + 1).flatMap((y, i) => {
    const all = log[y.id].map((z, n) => ({ ...z, id: `${y.id}${n}` }));
    return i < at || finished ? all : all.slice(0, 1 + Math.floor(x * all.length * 0.98));
  });
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [rows.length]);

  return (
    <div className="mx-auto max-w-2xl px-5 pb-32 pt-5 lg:max-w-5xl lg:pt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-[1.5rem] font-semibold leading-tight text-ink-900 md:text-4xl">{finished ? l('Your plan is ready', 'خطتك جاهزة') : <>{step.title}<Dots /></>}</h1>
        <p aria-hidden className="text-[17px] font-semibold tabular-nums text-ink-500">{Math.round((t / total) * 100)}%</p>
      </div>
      <div className="mb-3 mt-3 h-1 bg-ink-100" aria-hidden><div className="h-full bg-sage-600" style={{ width: `${(t / total) * 100}%` }} /></div>
      <div className="lg:grid lg:grid-cols-2 lg:gap-12">
      <Stage s={s} id={step.id} x={x} tick={Math.floor(t / TICK / 2)} scan={scan} loaded={loaded} />
      <ol ref={box} role="log" className="hide-scrollbar mt-1 h-[calc(100dvh-488px)] min-h-[176px] overflow-y-auto overscroll-contain pb-3 pt-3 lg:mt-0 lg:h-[calc(100dvh-300px)] lg:min-h-[290px] lg:border-t lg:border-ink-100">
        {rows.map((y, i) => {
          const Icon = ICON[y.act];
          const busy = i === rows.length - 1 && !finished;
          return (
            <li key={y.id} className="arrive relative flex gap-4 pb-4 last:pb-1">
              {i < rows.length - 1 && <span aria-hidden className="absolute bottom-1 start-[10px] top-7 w-px bg-ink-200" />}
              <Icon aria-hidden className={`mt-0.5 h-[21px] w-[21px] flex-none ${busy ? 'text-sage-600' : y.act === 'drop' ? 'text-terracotta-600' : 'text-ink-400'}`} strokeWidth={1.8} />
              <div className="min-w-0 flex-1">
                <p className="text-[16px] font-medium leading-6 text-ink-900">{y.name}{busy && <Dots />}</p>
                <p className={`text-[15px] leading-6 text-ink-500 ${y.act === 'think' ? '' : 'truncate'}`}>{y.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      </div>
      <div className="glass fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl px-5 py-3">
          <button type="button" onClick={onDone} className={`h-[52px] flex-1 text-[16px] font-semibold ${finished ? 'bg-sage-600 text-white hover:bg-sage-700' : 'border border-ink-200 text-ink-900 hover:border-ink-900'}`}>{finished ? l('See my plan', 'شاهد خطتي') : l('Skip', 'تخطَّ')}</button>
        </div>
      </div>
    </div>
  );
}
