import { useEffect, useRef, type KeyboardEvent } from 'react';

const ROW = 44;

/** A number wheel. Scrolling is the browser's own, so it has the speed and the weight the phone gives everything else. */
export default function Wheel({ label, unit, min, max, value, onChange }: { label: string; unit: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const now = useRef(value);
  const ready = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.scrollTop = (Math.round(now.current) - min) * ROW;
    // The first scroll event is ours, not the person's.
    const id = window.setTimeout(() => { ready.current = true; }, 120);
    return () => window.clearTimeout(id);
  }, [min]);

  const read = () => {
    const d = ref.current;
    if (!d || !ready.current) return;
    const v = Math.min(max, Math.max(min, min + Math.round(d.scrollTop / ROW)));
    if (v === now.current) return;
    now.current = v;
    navigator.vibrate?.(4);
    onChange(v);
  };
  const go = (v: number) => ref.current?.scrollTo({ top: (Math.min(max, Math.max(min, v)) - min) * ROW, behavior: 'smooth' });
  const key = (e: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(Math.round(value) + step);
  };

  return (
    <div className="min-w-0">
      <p className="mb-2 text-center text-[15px] font-semibold text-ink-900">{label}</p>
      <div className="wheel relative h-[220px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[88px] h-11 border-y border-ink-200 bg-sage-50" />
        <div ref={ref} role="spinbutton" tabIndex={0} aria-label={`${label}, ${unit}`} aria-valuemin={min} aria-valuemax={max} aria-valuenow={Math.round(value)} onKeyDown={key} onScroll={read}
          className="hide-scrollbar relative h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain py-[88px] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sage-600">
          {Array.from({ length: max - min + 1 }, (_, i) => (
            <div key={i} onClick={() => go(min + i)} className={`flex h-11 cursor-pointer snap-center items-center justify-center text-[22px] tabular-nums ${min + i === Math.round(value) ? 'font-semibold text-ink-900' : 'text-ink-500'}`}>{min + i}</div>
          ))}
        </div>
      </div>
      <p className="mt-1.5 text-center text-[14px] text-ink-500">{unit}</p>
    </div>
  );
}
