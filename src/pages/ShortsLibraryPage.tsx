import { useEffect, useRef, useState } from 'react';
import { Shuffle, X } from 'lucide-react';
import { SHORT_CATEGORIES, SHORTS, type ShortVideo } from '../data/shorts-library';
import YouTubeShortPlayer from '../components/YouTubeShortPlayer';
import { useTranslation } from '../i18n';

const PAGE_SIZE = 24;
const CATEGORIES = SHORT_CATEGORIES.filter((c) => SHORTS.some((s) => s.category === c.id));

function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface PlayerModalProps {
  shorts: ShortVideo[];
  startIndex: number;
  onClose: () => void;
}

function PlayerModal({ shorts, startIndex, onClose }: PlayerModalProps) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(startIndex);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Lock the body scroll while the modal is open so the back-page does not
  // scroll behind us.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Track which short is in view so we only mount three iframes total
  // (current, next, previous). Anything further uses the still thumbnail.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            const i = Number((entry.target as HTMLElement).dataset.index);
            if (Number.isFinite(i)) setIndex(i);
          }
        }
      },
      { root, threshold: [0.5, 0.75] },
    );
    root.querySelectorAll<HTMLElement>('[data-index]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [shorts]);

  // Esc to close, arrow keys to navigate.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'j') {
        document.querySelector<HTMLElement>(`[data-index="${index + 1}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'k') {
        document.querySelector<HTMLElement>(`[data-index="${index - 1}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onClose]);

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(`[data-index="${startIndex}"]`);
    el?.scrollIntoView({ block: 'start' });
  }, [startIndex]);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-ink-900/95 backdrop-blur-md">
      <button
        type="button"
        onClick={onClose}
        className="absolute end-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-cream-50/90 text-ink-900 backdrop-blur transition-colors hover:bg-cream-50"
        aria-label={t('shortsPage.close')}
      >
        <X className="h-4 w-4" />
      </button>

      <div
        ref={containerRef}
        className="hide-scrollbar h-full w-full snap-y snap-mandatory overflow-y-auto"
      >
        {shorts.map((s, i) => {
          const distance = Math.abs(i - index);
          const showIframe = distance <= 1;
          return (
            <div
              key={`${s.id}-${i}`}
              data-index={i}
              className="flex h-full w-full snap-start items-center justify-center px-2 py-4 md:px-6"
            >
              <YouTubeShortPlayer
                key={s.id}
                videoId={s.id}
                active={showIframe && i === index}
                className="aspect-[9/16] h-full max-h-[88vh] w-auto max-w-full rounded-3xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]"
              />
              {!(showIframe && i === index) && distance > 1 && null}
            </div>
          );
        })}
      </div>

      <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[14px] text-cream-100/80">
        {t('shortsPage.indexOf', { i: index + 1, n: shorts.length })}
      </p>
    </div>
  );
}

export default function ShortsLibraryPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [filter, setFilter] = useState('');
  const [deck, setDeck] = useState<ShortVideo[]>(() => shuffle(SHORTS));
  const [shown, setShown] = useState(PAGE_SIZE);
  const [start, setStart] = useState<number | null>(null);
  const list = filter ? deck.filter((s) => s.category === filter) : deck;
  const visible = list.slice(0, shown);

  useEffect(() => { document.title = l('Short videos | Zaytoun', 'فيديوهات قصيرة | زيتون'); });

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{l('Short videos', 'فيديوهات قصيرة')}</h1>
      <p className="mt-2 text-[16px] text-ink-600">{l('Food in under a minute. Open one and swipe up.', 'طبخ في أقل من دقيقة. افتح واحداً ثم اسحب للأعلى.')}</p>
      <div className="hide-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={l('Type', 'النوع')}>
        <button type="button" onClick={() => { setDeck(shuffle(SHORTS)); setFilter(''); setShown(PAGE_SIZE); }} className="flex h-11 flex-none items-center gap-2 border border-ink-200 px-4 text-[15px] text-ink-700 hover:border-ink-900"><Shuffle className="h-4 w-4" />{l('Surprise me', 'فاجئني')}</button>
        {CATEGORIES.map((c) => <button key={c.id} type="button" aria-pressed={filter === c.id} onClick={() => { setFilter(filter === c.id ? '' : c.id); setShown(PAGE_SIZE); }} className={`h-11 flex-none whitespace-nowrap border px-4 text-[15px] ${filter === c.id ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{l(c.name, c.nameAr)}</button>)}
      </div>
      <div className="mt-7 grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-4 xl:grid-cols-6">
        {visible.map((s, i) => {
          const kind = CATEGORIES.find((c) => c.id === s.category);
          return (
            <button key={s.id} type="button" onClick={() => setStart(i)} aria-label={`${l('Play', 'شغّل')}: ${kind ? l(kind.name, kind.nameAr) : ''} ${i + 1}`} className="group relative block aspect-[9/16] overflow-hidden bg-ink-900">
              <img src={`https://img.youtube.com/vi/${s.id}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            </button>
          );
        })}
      </div>
      {list.length > shown && <button type="button" onClick={() => setShown(shown + PAGE_SIZE)} className="btn-outline mx-auto mt-10 flex">{l('Show more', 'اعرض المزيد')}</button>}
      {start !== null && <PlayerModal shorts={list.slice(0, Math.max(shown, start + 60))} startIndex={start} onClose={() => setStart(null)} />}
    </div>
  );
}
