import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check } from 'lucide-react';
import RecipeImage from '../../components/RecipeImage';
import type { CoachState } from '../store';
import { planStory, type Step } from '../story';
import { useL } from './helpers';

const LINE = 620;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Words arrive one after the other, the way an answer is written. */
const Words = ({ text }: { text: string }) => (
  <>{text.split(' ').map((w, i) => <span key={i} className="word" style={{ '--i': i } as CSSProperties}>{w} </span>)}</>
);

export function StepBody({ step, lines = step.lines.length, live }: { step: Step; lines?: number; live?: boolean }) {
  return (
    <>
      {step.lines.slice(0, lines).map((x) => <p key={x} className="mt-1 text-[15px] leading-relaxed text-ink-500">{live ? <Words text={x} /> : x}</p>)}
      {step.photos && lines > 0 && (
        <div className="mt-3 grid max-w-md grid-cols-6 gap-1.5" aria-hidden>
          {step.photos.map((src, i) => (
            <span key={src} className={`relative block aspect-square overflow-hidden bg-cream-200 ${live ? 'arrive' : ''}`} style={{ '--i': i } as CSSProperties}>
              <RecipeImage src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </span>
          ))}
        </div>
      )}
    </>
  );
}

/** Shown once, after the last question: the plan is made, and this walks through how. */
export default function Building({ s, onDone }: { s: CoachState; onDone: () => void }) {
  const { ar, l } = useL();
  const steps = useMemo(() => planStory(s, ar), [s, ar]);
  // One count for the whole story: each step is its title, then its lines.
  const total = steps.reduce((n, x) => n + x.lines.length + 1, 0);
  const [at, setAt] = useState(() => (calm() ? total : 0));
  // The photos are fetched first, so they are there when their step comes.
  useEffect(() => { for (const x of steps) for (const src of x.photos ?? []) new Image().src = src; }, [steps]);
  const end = useRef<HTMLLIElement>(null);
  const finished = at >= total;

  useEffect(() => {
    const id = finished ? window.setTimeout(onDone, calm() ? 2500 : 1100) : window.setTimeout(() => setAt((n) => n + 1), at === 0 ? 350 : LINE);
    return () => window.clearTimeout(id);
  }, [at, finished, onDone]);
  useEffect(() => { if (!calm()) end.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [at]);

  const starts = steps.map((_, i) => steps.slice(0, i).reduce((n, x) => n + x.lines.length + 1, 0));
  const shown = steps.map((step, i) => ({ step, lines: at - starts[i], done: at >= starts[i] + step.lines.length + 1 })).filter((_, i) => at >= starts[i]);

  return (
    <div className="mx-auto max-w-2xl px-5 pb-36 pt-6 md:pt-12">
      <div className="mb-7 h-1 bg-ink-100" aria-hidden><div className="h-full bg-sage-600 transition-[width] duration-500 ease-out" style={{ width: `${(at / total) * 100}%` }} /></div>
      <h1 className={`text-[1.75rem] font-semibold leading-tight text-ink-900 md:text-4xl ${finished ? '' : 'thinking'}`}>{finished ? l('Your plan is ready', 'خطتك جاهزة') : l('Building your plan', 'أبني خطتك')}</h1>
      <ol role="log" className="mt-8">
        {shown.map(({ step, lines, done }, i) => (
          <li key={step.id} ref={i === shown.length - 1 ? end : undefined} className="relative flex gap-4 pb-7 last:pb-0">
            {i < shown.length - 1 && <span aria-hidden className="absolute bottom-0 start-[11px] top-7 w-px bg-ink-200" />}
            <span aria-hidden className="grid h-6 w-6 flex-none place-items-center">
              {done ? <span className="pop grid h-6 w-6 place-items-center bg-sage-600 text-white"><Check className="h-4 w-4" strokeWidth={3} /></span> : <span className="working h-3 w-3 bg-sage-600" />}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className={`text-[17px] font-semibold leading-6 text-ink-900 ${done ? '' : 'thinking'}`}>{step.title}</h2>
              <StepBody step={step} lines={Math.max(0, lines)} live />
            </div>
          </li>
        ))}
      </ol>
      <div className="glass fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl px-5 py-3">
          <button type="button" onClick={onDone} className={`h-[52px] flex-1 text-[16px] font-semibold ${finished ? 'bg-sage-600 text-white hover:bg-sage-700' : 'border border-ink-200 text-ink-900 hover:border-ink-900'}`}>{finished ? l('See my plan', 'شاهد خطتي') : l('Skip', 'تخطَّ')}</button>
        </div>
      </div>
    </div>
  );
}
