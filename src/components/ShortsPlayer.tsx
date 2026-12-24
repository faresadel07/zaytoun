import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { ChevronDown, ChevronUp, CookingPot, ExternalLink, Heart, Play, Share, Volume2, VolumeX, X } from 'lucide-react';
import { useL } from '../coach/ui/helpers';
import { KIND_BY_ID, poster, searchesFor, type Short } from '../data/shorts';
import { ShortsDeck } from '../lib/shorts-deck';
import { keepSound, markSeen, soundWanted } from '../lib/shorts-memory';
import CookIt from './CookIt';

const DOUBLE_TAP = 230;
const HOLD = 380;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** The vertical picture; the wide one for the rare clip that lost it. */
function Poster({ id, className }: { id: string; className: string }) {
  return <img src={poster(id)} alt="" draggable={false} onError={(e) => { const wide = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; if (e.currentTarget.src !== wide) e.currentTarget.src = wide; }} className={className} />;
}

function RailButton({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className="flex w-14 flex-col items-center gap-1 py-1.5 text-[13px] font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.6)] active:scale-90">
      <span className="grid h-10 w-10 place-items-center [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.5))]">{children}</span>
      {label}
    </button>
  );
}

interface Props {
  /** Fixed while the player is open. */
  list: Short[];
  start: number;
  /** Where the tapped picture is on the page: the player grows out of it. */
  from: RefObject<DOMRect | undefined>;
  saved: string[];
  onSave: (id: string) => void;
  onMove: (id: string) => void;
  onClose: () => void;
}

export default function ShortsPlayer({ list, start, from: grown, saved, onSave, onMove, onClose }: Props) {
  const { ar, l } = useL();
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const hosts = useRef<(HTMLDivElement | null)[]>([]);
  const deck = useRef<ShortsDeck | null>(null);
  const [index, setIndex] = useState(start);
  const [playing, setPlaying] = useState('');
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(soundWanted);
  const [blocked, setBlocked] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [fast, setFast] = useState(false);
  const [cooking, setCooking] = useState(false);
  const [beat, setBeat] = useState(0);
  const [said, setSaid] = useState('');
  const bar = useRef<HTMLDivElement>(null);
  const timeText = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  const watched = useRef({ id: '', part: 0 });
  const indexNow = useRef(start);
  const short = list[index];
  const canCook = searchesFor(short).length > 0;

  const go = useCallback((to: number, smooth = true) => {
    const box = scroller.current;
    if (!box || to < 0 || to >= list.length) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: to * box.clientHeight, behavior: smooth && !calm ? 'smooth' : 'instant' });
  }, [list.length]);

  // Opening: a real dialog, so the page behind is out of reach and Escape works.
  useLayoutEffect(() => {
    const d = dialog.current;
    const from = grown.current;
    const box = scroller.current;
    if (!d || !box) return;
    d.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.scrollTo({ top: start * box.clientHeight, behavior: 'instant' });
    const stage = box.querySelector<HTMLElement>(`[data-stage="${start}"]`)?.getBoundingClientRect();
    if (from && stage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.animate([
        { transformOrigin: '0 0', transform: `translate(${from.left - stage.left * (from.width / stage.width)}px, ${from.top - stage.top * (from.width / stage.width)}px) scale(${from.width / stage.width})`, opacity: 0.4 },
        { transformOrigin: '0 0', transform: 'none', opacity: 1 },
      ], { duration: 340, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
    }
    return () => { document.body.style.overflow = before; d.close(); };
    // Runs once: the list and the first clip do not change while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const made = new ShortsDeck(hosts.current.filter((h) => h !== null), soundWanted(), {
      playing: setPlaying,
      paused: setPaused,
      blocked: setBlocked,
      stuck: setStuck,
      gone: (id) => { if (list[indexNow.current]?.id === id) go(indexNow.current + 1); },
    });
    deck.current = made;
    const sleep = () => made.sleep(document.hidden);
    document.addEventListener('visibilitychange', sleep);
    return () => { document.removeEventListener('visibilitychange', sleep); made.destroy(); deck.current = null; };
  }, [list, go]);

  // The clip in the middle of the screen is the one that plays.
  useEffect(() => {
    indexNow.current = index;
    const ids = ['', '', ''];
    for (const i of [index - 1, index, index + 1]) if (list[i]) ids[i % 3] = list[i].id;
    deck.current?.show(ids, index % 3);
    watched.current = { id: list[index].id, part: 0 };
    onMove(list[index].id);
    return () => { if (watched.current.id) markSeen(watched.current.id, watched.current.part); };
  }, [index, list, onMove]);

  const settle = () => {
    const box = scroller.current;
    if (!box) return;
    const at = Math.max(0, Math.min(list.length - 1, Math.round(box.scrollTop / box.clientHeight)));
    if (at !== indexNow.current) { indexNow.current = at; setIndex(at); setFast(false); setPlaying(''); }
  };

  // Turning the phone changes the height of a page: stay on the same clip.
  useEffect(() => {
    const keep = () => go(indexNow.current, false);
    window.addEventListener('resize', keep);
    return () => window.removeEventListener('resize', keep);
  }, [go]);

  const paint = useCallback((at: number, of: number) => {
    bar.current?.style.setProperty('--at', String(Math.min(1, at / of)));
    bar.current?.setAttribute('aria-valuenow', String(Math.round((at / of) * 100)));
    if (timeText.current) timeText.current.textContent = `${clock(at)} / ${clock(of)}`;
  }, []);
  useEffect(() => {
    paint(0, 1);
    const id = window.setInterval(() => {
      const t = deck.current?.time();
      if (!t || dragging.current || document.hidden || playing !== list[index].id) return;
      paint(t.at, t.of);
      watched.current.part = Math.max(watched.current.part, t.at / t.of);
      // Back to the start just before the end, where YouTube would cover the clip with others.
      if (t.of > 3 && t.of - t.at < 0.45) deck.current?.seek(0, true);
    }, 150);
    return () => window.clearInterval(id);
  }, [index, list, playing, paint]);

  const changeSound = (on: boolean) => { setSound(on); keepSound(on); deck.current?.setSound(on); };
  const save = () => { if (!saved.includes(short.id)) setBeat((n) => n + 1); onSave(short.id); };

  async function share() {
    const url = `${window.location.origin}/shorts?v=${short.id}`;
    const title = short.title || l('A clip from Zaytoun', 'مقطع من زيتون');
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setSaid(l('Link copied', 'نُسخ الرابط')); window.setTimeout(() => setSaid(''), 2200); }
    } catch { /* the share menu was closed */ }
  }

  // One tap pauses, two save, a long press plays at double speed.
  const touch = useRef({ hold: 0, tap: 0, held: false });
  const release = () => {
    window.clearTimeout(touch.current.hold);
    if (touch.current.held) { deck.current?.speed(1); setFast(false); }
  };
  const press = (e: PointerEvent) => {
    if (e.button !== 0) return;
    touch.current.held = false;
    window.clearTimeout(touch.current.hold);
    touch.current.hold = window.setTimeout(() => { touch.current.held = true; deck.current?.speed(2); setFast(true); }, HOLD);
  };
  const tap = () => {
    if (touch.current.held) { touch.current.held = false; return; }
    if (blocked) { changeSound(true); return; }
    if (touch.current.tap) {
      window.clearTimeout(touch.current.tap);
      touch.current.tap = 0;
      setBeat((n) => n + 1);
      if (!saved.includes(short.id)) onSave(short.id);
      return;
    }
    touch.current.tap = window.setTimeout(() => { touch.current.tap = 0; deck.current?.pause(!paused); }, DOUBLE_TAP);
  };
  useEffect(() => { const t = touch.current; return () => { window.clearTimeout(t.hold); window.clearTimeout(t.tap); }; }, []);

  const skip = (by: number) => { const t = deck.current?.time(); if (t) { const to = Math.max(0, Math.min(t.of - 0.6, t.at + by)); deck.current?.seek(to, true); paint(to, t.of); } };
  const keys = (e: KeyboardEvent) => {
    if (cooking || e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = (e.target as Element).closest('button, a') !== null;
    const run: Record<string, () => void> = {
      ArrowDown: () => go(index + 1), ArrowUp: () => go(index - 1), PageDown: () => go(index + 1), PageUp: () => go(index - 1),
      ArrowRight: () => skip(5), ArrowLeft: () => skip(-5), m: () => changeSound(blocked || !sound), l: save,
      ...(onButton ? {} : { ' ': () => deck.current?.pause(!paused) }),
    };
    const act = run[e.key];
    if (act) { e.preventDefault(); act(); }
  };

  const drag = (e: PointerEvent<HTMLDivElement>, done: boolean) => {
    const t = deck.current?.time();
    if (!t || !dragging.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const to = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (t.of - 0.6);
    paint(to, t.of);
    if (done) { dragging.current = false; deck.current?.seek(to, true); }
  };

  const near = [index - 2, index - 1, index, index + 1, index + 2].filter((i) => i >= 0 && i < list.length);
  const silent = !sound || blocked;
  return (
    <dialog
      ref={dialog}
      aria-label={l('Short videos', 'فيديوهات قصيرة')}
      onCancel={(e) => { if (e.target === dialog.current) { e.preventDefault(); onClose(); } }}
      onKeyDown={keys}
      className="shorts fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-black p-0 text-white"
    >
      {/* A tiny picture stretched over the screen is soft by itself: no costly blur while a clip plays. */}
      <img key={short.id} aria-hidden alt="" src={`https://i.ytimg.com/vi/${short.id}/default.jpg`} className="arrive absolute inset-0 h-full w-full object-cover opacity-35" />

      <div ref={scroller} onScroll={settle} className="hide-scrollbar absolute inset-0 snap-y snap-mandatory overflow-y-auto overscroll-none">
        <div className="relative" style={{ height: `${list.length * 100}%` }}>
          {/* The three players move over the list; they are never rebuilt. */}
          {[0, 1, 2].map((n) => {
            const at = [index - 1, index, index + 1].find((i) => i >= 0 && i % 3 === n) ?? n;
            return (
              <div key={n} aria-hidden className="pointer-events-none absolute inset-x-0 h-[100dvh]" style={{ top: `calc(${at} * 100dvh)` }}>
                <div ref={(el) => { hosts.current[n] = el; }} className="shorts-stage overflow-hidden bg-black [&>iframe]:block [&>iframe]:h-full [&>iframe]:w-full" />
              </div>
            );
          })}
          {near.map((i) => {
            const s = list[i];
            const now = i === index;
            const kind = KIND_BY_ID.get(s.kind);
            return (
              <section key={s.id} aria-hidden={!now} inert={!now} className="absolute inset-x-0 h-[100dvh] snap-start snap-always" style={{ top: `calc(${i} * 100dvh)` }}>
                <div data-stage={i} className="shorts-stage select-none [-webkit-touch-callout:none]">
                  <Poster id={s.id} className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${now && playing === s.id ? 'opacity-0 transition-opacity duration-200' : ''}`} />
                  <button
                    type="button"
                    aria-label={paused ? l('Play', 'شغّل') : l('Pause', 'أوقف')}
                    onPointerDown={press} onPointerUp={release} onPointerCancel={release} onPointerLeave={release} onContextMenu={(e) => e.preventDefault()} onClick={tap}
                    className="absolute inset-0 cursor-default !transform-none touch-pan-y outline-none"
                  />
                  {now && paused && <span aria-hidden className="pop pointer-events-none absolute inset-0 m-auto grid h-20 w-20 place-items-center bg-black/45"><Play className="h-10 w-10 fill-current" /></span>}
                  {now && beat > 0 && <span key={beat} aria-hidden className="shorts-heart pointer-events-none absolute inset-0 m-auto grid h-28 w-28 place-items-center"><Heart className="h-28 w-28 fill-terracotta-500 text-terracotta-500" /></span>}
                  {now && playing !== s.id && !stuck && <span aria-hidden className="shorts-load pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white" />}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pb-12 pe-[4.75rem] ps-4 pt-28 md:pe-4">
                    <p className="line-clamp-2 text-[17px] font-semibold leading-snug"><bdi>{s.title || (kind ? l(kind.en, kind.ar) : '')}</bdi></p>
                    <p className="mt-1 truncate text-[14px] text-white/80"><bdi>{s.channel}</bdi></p>
                    {now && canCook && <button type="button" onClick={() => { setCooking(true); deck.current?.pause(true); }} className="pointer-events-auto mt-3 inline-flex h-11 items-center gap-2 bg-white px-4 text-[16px] font-semibold text-black"><CookingPot className="h-5 w-5" />{l('Cook it', 'اطبخها')}</button>}
                  </div>
                  <div className="shorts-rail">
                    <RailButton label={l('Save', 'احفظ')} pressed={saved.includes(s.id)} onClick={save}><Heart className={`h-8 w-8 ${saved.includes(s.id) ? 'pop fill-terracotta-500 text-terracotta-500' : ''}`} /></RailButton>
                    <RailButton label={l('Share', 'شارك')} onClick={() => void share()}><Share className="h-7 w-7" /></RailButton>
                    <a href={`https://www.youtube.com/shorts/${s.id}`} target="_blank" rel="noreferrer" onClick={() => deck.current?.pause(true)} className="flex w-14 flex-col items-center gap-1 py-1.5 text-[13px] font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
                      <span className="grid h-10 w-10 place-items-center [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.5))]"><ExternalLink className="h-7 w-7" /></span>YouTube
                    </a>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <button type="button" onClick={onClose} aria-label={l('Close', 'أغلق')} className="absolute start-3 top-[calc(0.75rem+env(safe-area-inset-top))] grid h-12 w-12 place-items-center bg-black/35 md:start-6 md:top-6"><X className="h-6 w-6" /></button>
      <button type="button" onClick={() => changeSound(silent)} aria-label={silent ? l('Turn sound on', 'شغّل الصوت') : l('Turn sound off', 'اكتم الصوت')} className="absolute end-3 top-[calc(0.75rem+env(safe-area-inset-top))] flex h-12 min-w-12 items-center justify-center gap-2 bg-black/35 px-3 text-[15px] font-medium md:end-6 md:top-6">
        {silent ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}{blocked && l('Tap for sound', 'المس لتشغيل الصوت')}
      </button>
      {fast && <p className="pointer-events-none absolute inset-x-0 top-[calc(1.4rem+env(safe-area-inset-top))] mx-auto w-fit bg-black/45 px-3 py-1 text-[15px] font-semibold">{l('2x speed', 'سرعة مضاعفة')}</p>}
      {stuck && (
        <div role="status" className="absolute inset-x-6 top-1/3 mx-auto max-w-xs bg-black/75 p-5 text-center text-[16px]">
          <p>{l('This clip does not load here.', 'لم يعمل هذا المقطع هنا.')}</p>
          <a href={`https://www.youtube.com/shorts/${short.id}`} target="_blank" rel="noreferrer" className="mt-3 inline-block font-semibold underline underline-offset-4">{l('Open it on YouTube', 'افتحه في YouTube')}</a>
        </div>
      )}
      <p role="status" className={`pointer-events-none absolute inset-x-0 bottom-24 mx-auto w-fit bg-black/75 px-4 py-2 text-[15px] ${said ? '' : 'opacity-0'}`}>{said}</p>

      <div className="absolute inset-y-0 end-6 my-auto hidden h-fit flex-col gap-3 md:flex">
        <button type="button" disabled={index === 0} onClick={() => go(index - 1)} aria-label={l('Previous clip', 'المقطع السابق')} className="grid h-14 w-14 place-items-center bg-white/15 hover:bg-white/25 disabled:opacity-30"><ChevronUp className="h-7 w-7" /></button>
        <button type="button" disabled={index === list.length - 1} onClick={() => go(index + 1)} aria-label={l('Next clip', 'المقطع التالي')} className="grid h-14 w-14 place-items-center bg-white/15 hover:bg-white/25 disabled:opacity-30"><ChevronDown className="h-7 w-7" /></button>
      </div>

      <div className="shorts-seek" dir="ltr">
        <div
          ref={bar}
          role="slider" tabIndex={0} aria-label={l('Position in the clip', 'موضع المقطع')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}
          onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); drag(e, false); }}
          onPointerMove={(e) => drag(e, false)} onPointerUp={(e) => drag(e, true)} onPointerCancel={() => { dragging.current = false; }}
          className="group relative h-9 cursor-pointer touch-none outline-none"
        >
          <span className="absolute inset-x-0 bottom-3 h-[3px] bg-white/30 transition-[height] group-hover:h-1.5 group-focus-visible:h-1.5 group-active:h-2"><span className="block h-full origin-left bg-white" style={{ transform: 'scaleX(var(--at, 0))' }} /></span>
          <span ref={timeText} className="pointer-events-none absolute inset-x-0 bottom-8 mx-auto w-fit bg-black/60 px-2 py-0.5 text-[14px] tabular-nums opacity-0 group-active:opacity-100" />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`${short.title}${ar ? '، ' : ', '}${short.channel}`}</p>
      {cooking && <CookIt short={short} onClose={() => { setCooking(false); deck.current?.pause(false); }} />}
    </dialog>
  );
}
