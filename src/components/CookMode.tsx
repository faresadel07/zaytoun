import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ListChecks, Timer, Volume2, VolumeX, X } from 'lucide-react';
import { useSnap } from '../hooks/useSnap';
import { useTranslation } from '../i18n';
import { chime, readyChime } from '../lib/chime';
import { detectTimers, fmtRemaining } from '../lib/timer';
import { createVoiceController, isVoiceSupported } from '../lib/voice';

interface Running { key: string; label: string; step: number; end: number }

const clock = () => Date.now();

/** Keeps the screen awake while cooking, and again after coming back to the page. */
function useAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let over = false;
    const ask = async () => {
      if (document.visibilityState !== 'visible') return;
      try { const got = await navigator.wakeLock?.request('screen'); if (over) void got?.release(); else lock = got; } catch { /* the phone decides, for example on low battery */ }
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    return () => { over = true; document.removeEventListener('visibilitychange', ask); void lock?.release(); };
  }, []);
}

/** The recipe one step at a time, in letters you can read from the stove. */
export default function CookMode({ title, image, steps, ingredients, onClose }: { title: string; image: string; steps: string[]; ingredients: string[]; onClose: () => void }) {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const box = useRef<HTMLDialogElement>(null);
  const { ref, at, go } = useSnap(steps.length + 1);
  const [list, setList] = useState(false);
  const [aloud, setAloud] = useState(false);
  const [voice] = useState(createVoiceController);
  const [running, setRunning] = useState<Running[]>([]);
  const [ended, setEnded] = useState<Running[]>([]);
  const [now, setNow] = useState(clock);
  useAwake();
  const last = at === steps.length;

  useEffect(() => {
    const d = box.current;
    if (!d) return;
    d.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; d.close(); };
  }, []);

  useEffect(() => {
    if (aloud && at < steps.length) voice.speak(steps[at]);
    return () => voice.stop();
  }, [aloud, at, steps, voice]);

  useEffect(() => {
    if (!running.length) return;
    const id = window.setInterval(() => {
      const t = clock();
      setNow(t);
      const done = running.filter((r) => r.end <= t);
      if (!done.length) return;
      chime();
      setEnded((e) => [...e, ...done]);
      setRunning((r) => r.filter((x) => x.end > t));
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  const time = (key: string, label: string, step: number, seconds: number) => {
    readyChime();
    const t = clock();
    setNow(t);
    setEnded((e) => e.filter((x) => x.key !== key));
    setRunning((r) => (r.some((x) => x.key === key) ? r.filter((x) => x.key !== key) : [...r, { key, label, step, end: t + seconds * 1000 }]));
  };
  const left = (r: Running) => fmtRemaining(Math.max(0, Math.ceil((r.end - now) / 1000)));
  const icon = 'grid h-12 w-12 flex-none place-items-center text-white';

  return (
    <dialog
      ref={box}
      aria-label={l(`Cooking ${title}`, `طبخ ${title}`)}
      onCancel={(e) => { e.preventDefault(); if (list) setList(false); else onClose(); }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        go(at + ((e.key === 'ArrowRight') === ar ? -1 : 1));
      }}
      className="cook fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-ink-900 p-0 text-white"
    >
      <div className="mx-auto flex h-full max-w-3xl flex-col pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
        <div className="flex items-center gap-1 px-2 pt-2">
          <button type="button" onClick={onClose} className={icon} aria-label={l('Close cooking', 'أغلق وضع الطبخ')}><X className="h-6 w-6" /></button>
          <p className="min-w-0 flex-1 truncate text-center text-[16px] font-semibold">{title}</p>
          {isVoiceSupported() && <button type="button" onClick={() => setAloud(!aloud)} aria-pressed={aloud} className={icon} aria-label={l('Read each step to me', 'اقرأ لي كل خطوة')}>{aloud ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6 opacity-70" />}</button>}
          <button type="button" onClick={() => setList(!list)} aria-pressed={list} aria-expanded={list} className={`${icon} ${list ? 'bg-white !text-ink-900' : ''}`} aria-label={l('Ingredients', 'المكونات')}><ListChecks className="h-6 w-6" /></button>
        </div>
        <div aria-hidden className="mt-1 grid auto-cols-fr grid-flow-col gap-1 px-5">
          {steps.map((_, i) => <span key={i} className={`h-[3px] transition-colors duration-300 ${i <= at ? 'bg-white' : 'bg-white/25'}`} />)}
        </div>

        {(running.length > 0 || ended.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-2 px-5" role="status">
            {running.map((r) => <button key={r.key} type="button" onClick={() => go(r.step)} className="inline-flex min-h-11 items-center gap-2 bg-white px-4 text-[17px] font-semibold tabular-nums text-ink-900"><Timer className="h-4 w-4" />{left(r)}<span className="text-[14px] font-normal">{l(`step ${r.step + 1}`, `الخطوة ${r.step + 1}`)}</span></button>)}
            {ended.map((r) => <button key={r.key} type="button" onClick={() => { setEnded((e) => e.filter((x) => x.key !== r.key)); go(r.step); }} className="inline-flex min-h-11 items-center gap-2 bg-terracotta-500 px-4 text-[16px] font-semibold text-white"><Timer className="h-4 w-4" />{l(`${r.label} is up, step ${r.step + 1}`, `انتهى وقت الخطوة ${r.step + 1}`)}</button>)}
          </div>
        )}

        <div className="relative min-h-0 flex-1">
          <div ref={ref} className="hide-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain">
            {steps.map((step, i) => (
              <section key={i} aria-hidden={i !== at} inert={i !== at} className="flex h-full w-full flex-none snap-center snap-always overflow-y-auto px-6 py-6">
                <div className="my-auto w-full">
                  <p className="text-[15px] text-white/70">{l(`Step ${i + 1} of ${steps.length}`, `الخطوة ${i + 1} من ${steps.length}`)}</p>
                  <p className={`mt-3 font-semibold leading-[1.5] ${step.length > 260 ? 'text-[1.25rem] md:text-2xl' : step.length > 130 ? 'text-[1.45rem] md:text-3xl' : 'text-[1.8rem] md:text-4xl'} md:leading-[1.45]`}>{step}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {detectTimers(step).map((t, n) => {
                      const key = `${i}-${n}`;
                      const on = running.find((r) => r.key === key);
                      return <button key={key} type="button" onClick={() => time(key, t.label, i, t.seconds)} className={on ? 'btn-light tabular-nums' : 'btn-ghost'}><Timer className="h-5 w-5" />{on ? l(`Stop ${left(on)}`, `أوقف ${left(on)}`) : l(`Time ${t.label}`, `احسب ${t.label}`)}</button>;
                    })}
                  </div>
                </div>
              </section>
            ))}
            <section aria-hidden={!last} inert={!last} className="relative flex h-full w-full flex-none snap-center snap-always items-end overflow-hidden">
              <img src={image} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
              <div className="shade relative w-full px-6 pb-8 pt-40"><p className="text-4xl font-semibold leading-tight">{l('Enjoy your meal', 'صحتين وعافية')}</p><p className="mt-1 text-[17px] text-white/85">{title}</p></div>
            </section>
          </div>
          {list && (
            <div className="arrive absolute inset-0 overflow-y-auto bg-ink-900 px-6 py-5">
              <h2 className="text-2xl font-semibold">{l('Ingredients', 'المكونات')}</h2>
              <ul className="mt-3 divide-y divide-white/15 text-[18px] leading-relaxed">{ingredients.map((x, i) => <li key={i} className="py-3">{x}</li>)}</ul>
            </div>
          )}
        </div>

        <div className="grid grid-cols-[auto_1fr] gap-3 px-5 pb-4 pt-2">
          <button type="button" onClick={() => { setList(false); go(at - 1); }} disabled={at === 0} className="btn-ghost min-h-14 disabled:opacity-30" aria-label={l('Previous step', 'الخطوة السابقة')}><ArrowLeft className="rtl-flip h-5 w-5" /></button>
          <button type="button" onClick={() => { if (list) setList(false); else if (last) onClose(); else go(at + 1); }} className="btn-light min-h-14 text-[18px]">
            {list ? l('Back to the step', 'ارجع للخطوة') : last ? l('Done', 'تم') : at === steps.length - 1 ? l('Finish', 'أنهيت الطبخ') : <>{l('Next step', 'الخطوة التالية')}<ArrowRight className="rtl-flip h-5 w-5" /></>}
          </button>
        </div>
      </div>
    </dialog>
  );
}
