import { createContext, useCallback, useContext, useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../i18n';
import { project, rubber, spring } from '../lib/spring';

/** Slides the sheet away first, then runs what comes next. */
const Dismiss = createContext<(after?: () => void) => void>((after) => after?.());
// eslint-disable-next-line react-refresh/only-export-components
export const useDismiss = () => useContext(Dismiss);

interface Drag { y: number; at: number; trail: [y: number, t: number][]; moved: boolean }

/**
 * Native dialog: Escape, focus handling and an inert page behind come for free.
 * On a phone it follows the finger from its bar and leaves with the speed of the flick.
 */
export function Sheet({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();
  const offset = useRef(0);
  const stop = useRef<() => void>(() => {});
  const drag = useRef<Drag | null>(null);
  const leaving = useRef(false);

  const place = useCallback((y: number) => {
    const d = ref.current;
    if (!d) return;
    offset.current = y;
    d.style.transform = y ? `translate3d(0, ${y}px, 0)` : '';
    d.style.setProperty('--veil', String(Math.max(0, 1 - Math.max(0, y) / d.offsetHeight)));
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    leaving.current = false;
    place(d.offsetHeight * (window.innerWidth < 768 ? 1 : 0.08));
    stop.current = spring({ from: offset.current, to: 0, response: 0.36, onStep: place });
    return () => { stop.current(); document.body.style.overflow = before; d.close(); };
  }, [place]);

  const leave = useCallback((after: () => void, velocity = 0) => {
    const d = ref.current;
    if (!d || leaving.current) return;
    leaving.current = true;
    stop.current();
    stop.current = spring({ from: offset.current, to: d.offsetHeight + 8, velocity, response: 0.3, near: 12, onStep: place, onEnd: after });
  }, [place]);
  const dismiss = useCallback((after?: () => void) => leave(after ?? onClose), [leave, onClose]);

  const down = (e: PointerEvent<HTMLElement>) => {
    if (leaving.current || (e.target as Element).closest('button')) return;
    stop.current();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, at: offset.current, trail: [[e.clientY, e.timeStamp]], moved: false };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = drag.current;
    if (!g) return;
    const by = e.clientY - g.y;
    if (!g.moved && Math.abs(by) < 6) return;
    g.moved = true;
    g.trail = [...g.trail.slice(-5), [e.clientY, e.timeStamp]];
    const y = g.at + by;
    place(y < 0 ? rubber(y, 300) : y);
  };
  const up = () => {
    const g = drag.current;
    drag.current = null;
    if (!g) return;
    const [first, last] = [g.trail[0], g.trail[g.trail.length - 1]];
    const speed = last[1] > first[1] ? ((last[0] - first[0]) / (last[1] - first[1])) * 1000 : 0;
    const d = ref.current;
    if (d && offset.current + project(speed) > d.offsetHeight * 0.45) leave(onClose, speed);
    else stop.current = spring({ from: offset.current, to: 0, velocity: speed, onStep: place });
  };

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); dismiss(); }}
      onClick={(e) => { if (e.target === ref.current) dismiss(); }}
      className={`sheet m-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto overscroll-contain bg-cream-50 p-0 text-ink-900 md:m-auto ${wide ? 'md:max-w-4xl' : 'md:max-w-2xl'}`}
    >
      <Dismiss.Provider value={dismiss}>
        <div className="glass sticky top-0 z-10 cursor-grab touch-none select-none active:cursor-grabbing md:cursor-default" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span aria-hidden className="mx-auto block h-1 w-9 translate-y-2 bg-ink-200 dark:bg-ink-500 md:hidden" />
          <div className="flex items-center justify-between px-5 py-2">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button type="button" onClick={() => dismiss()} aria-label={t('common.close')} className="-me-3 grid h-11 w-11 place-items-center text-ink-600 hover:text-ink-900">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="p-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))]">{children}</div>
      </Dismiss.Provider>
    </dialog>
  );
}
