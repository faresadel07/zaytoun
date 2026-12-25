import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useSnap } from '../../hooks/useSnap';
import { useUnderHeader } from '../../hooks/useUnderHeader';
import { TALL, type Part } from './day';

const HOLD = 5200;

/** One day, one screen: each part of it fills the stage and turns under the finger. */
export default function Stage({ parts, start, label, children }: { parts: Part[]; start: number; label: string; children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const { ref, at, go } = useSnap(parts.length, start);
  const [auto, setAuto] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([start]));
  const turns = useRef(0);
  useUnderHeader(box);

  // It turns by itself through one day, and stops for good once a finger or a key takes over.
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => {
      if (document.hidden || window.scrollY > window.innerHeight * 0.6) { setAuto(false); return; }
      if (turns.current >= parts.length) { setAuto(false); return; }
      turns.current += 1;
      go((at + 1) % parts.length);
    }, HOLD);
    return () => window.clearTimeout(id);
  }, [auto, at, go, parts.length]);

  // The other photos are fetched after the first one has shown.
  useEffect(() => {
    const id = window.setTimeout(() => setSeen(new Set(parts.map((_, i) => i))), 1200);
    return () => window.clearTimeout(id);
  }, [parts]);

  const hold = () => setAuto(false);
  const pick = (i: number) => { hold(); go(i); };

  return (
    <section ref={box} aria-label={label} className="stage relative -mt-14 bg-ink-900 text-white md:-mt-16" onPointerDown={hold} onKeyDown={hold}>
      <div ref={ref} className="hide-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain">
        {parts.map((p, i) => {
          const tall = TALL[p.image];
          return (
            <Link key={p.key} to={p.to} state={{ image: p.image }} draggable={false} tabIndex={i === at ? 0 : -1} aria-hidden={i !== at} className="relative block h-full w-full flex-none snap-center snap-always overflow-hidden">
              <span className="stage-photo">
                {(seen.has(i) || i === at) && (
                  <picture>
                    {tall && <source media="(min-width: 1024px)" srcSet={`${tall}-wide.webp`} />}
                    <img src={tall ? `${tall}.webp` : p.image} alt="" fetchPriority={i === start ? 'high' : 'low'} draggable={false} className="stage-img h-full w-full object-cover" />
                  </picture>
                )}
              </span>
              <span className={`stage-name ${i === at ? 'is-on' : ''}`}>
                <span className="block text-[15px] text-white/80">{p.slot}</span>
                <span className="block text-[1.65rem] font-semibold leading-tight md:text-4xl">{p.title}</span>
                <span className="mt-1 block text-[15px] tabular-nums text-white/80">{p.facts}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="stage-words pointer-events-none">
        <div className="pointer-events-auto">{children}</div>
        <div role="group" aria-label={label} className="pointer-events-auto mt-4 grid auto-cols-fr grid-flow-col gap-2 md:max-w-md">
          {parts.map((p, i) => (
            <button key={p.key} type="button" aria-pressed={i === at} onClick={() => pick(i)} className={`min-h-11 pt-1 text-start text-[14px] ${i === at ? 'font-semibold text-white' : 'text-white/70'}`}>
              <span aria-hidden className="relative mb-2 block h-[3px] overflow-hidden bg-white/30">
                {i === at && <span className={`absolute inset-0 bg-white ${auto ? 'stage-fill' : ''}`} style={auto ? { animationDuration: `${HOLD}ms` } : undefined} />}
              </span>
              {p.slot}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
