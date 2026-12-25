import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** A sideways row of full-width pages: which one is showing, and moving to another. Works in both reading directions. */
export function useSnap(count: number, start = 0) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(start);
  const now = useRef(start);

  const go = useCallback((i: number, smooth = true) => {
    const el = ref.current;
    if (!el) return;
    const to = Math.max(0, Math.min(count - 1, i));
    const side = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: side * to * el.clientWidth, behavior: smooth && !calm ? 'smooth' : 'instant' });
  }, [count]);

  useLayoutEffect(() => go(now.current, false), [go]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const i = Math.max(0, Math.min(count - 1, Math.round(Math.abs(el.scrollLeft) / (el.clientWidth || 1))));
      if (i !== now.current) { now.current = i; setAt(i); }
    };
    // Turning the phone changes the width of a page: stay on the same one.
    let width = el.clientWidth;
    const size = new ResizeObserver(() => { if (el.clientWidth !== width) { width = el.clientWidth; go(now.current, false); } });
    el.addEventListener('scroll', onScroll, { passive: true });
    size.observe(el);
    return () => { el.removeEventListener('scroll', onScroll); size.disconnect(); };
  }, [count, go]);

  return { ref, at, go };
}
