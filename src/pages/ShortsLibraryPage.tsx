import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, Play, Shuffle } from 'lucide-react';
import ShortsPlayer from '../components/ShortsPlayer';
import { useL } from '../coach/ui/helpers';
import { KINDS, KIND_BY_ID, SHORT_BY_ID, poster, type Short } from '../data/shorts';
import { arrange, savedShorts, subscribe, toggleSaved } from '../lib/shorts-memory';

const PAGE_SIZE = 24;
/** Kept while the site is open, so coming back from a recipe shows the same clips. */
const orders = new Map<string, Short[]>();
const orderOf = (kind: string) => {
  const list = orders.get(kind) ?? arrange(kind);
  orders.set(kind, list);
  return list;
};

export default function ShortsLibraryPage() {
  const { ar, l } = useL();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation() as { state: { opened?: boolean } | null };
  const saved = useSyncExternalStore(subscribe, savedShorts);
  const asked = params.get('kind') ?? '';
  const kind = asked === 'saved' || KIND_BY_ID.has(asked) ? asked : '';
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState(PAGE_SIZE);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `round` asks for a new order
  const deck = useMemo(() => (kind === 'saved' ? saved.flatMap((id) => SHORT_BY_ID.get(id) ?? []) : orderOf(kind)), [kind, saved, round]);
  const from = useRef<DOMRect | undefined>(undefined);

  const wanted = SHORT_BY_ID.get(params.get('v') ?? '');
  // The list stays as it was when the player opened, even if a clip leaves the saved ones.
  const [open, setOpen] = useState<{ v: Short; list: Short[]; start: number } | null>(null);
  if (wanted && open?.v !== wanted) {
    const at = deck.indexOf(wanted);
    setOpen({ v: wanted, list: at < 0 ? [wanted, ...deck] : deck, start: Math.max(0, at) });
  } else if (!wanted && open) setOpen(null);

  useEffect(() => { document.title = l('Short videos | Zaytoun', 'فيديوهات قصيرة | زيتون'); });

  const address = useCallback((id: string) => `/shorts?${new URLSearchParams({ ...(kind ? { kind } : {}), ...(id ? { v: id } : {}) }).toString()}`.replace(/\?$/, ''), [kind]);
  const play = (s: Short, picture?: Element) => {
    from.current = picture?.getBoundingClientRect();
    navigate(address(s.id), { state: { opened: true } });
  };
  const close = () => { if (state?.opened) navigate(-1); else navigate(address(''), { replace: true }); };
  // The address follows the clip on screen without asking the router to draw the page again.
  const follow = useCallback((id: string) => window.history.replaceState(window.history.state, '', address(id)), [address]);
  const choose = (next: string) => { setShown(PAGE_SIZE); navigate(next && next !== kind ? `/shorts?kind=${next}` : '/shorts', { replace: true }); };
  const again = () => { orders.delete(kind); setShown(PAGE_SIZE); setRound(round + 1); };

  const chip = (on: boolean) => `flex h-11 flex-none items-center gap-2 whitespace-nowrap border px-4 text-[15px] ${on ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`;
  const count = saved.length;
  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <div className="md:flex md:items-end md:justify-between md:gap-8">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">{l('Short videos', 'فيديوهات قصيرة')}</h1>
          <p className="mt-2 text-[16px] text-ink-600">{l('Swipe up for the next one. When a dish looks good, open its recipe.', 'اسحب للأعلى للتالي، وإذا أعجبك طبق افتح وصفته.')}</p>
        </div>
        <div className="mt-5 flex gap-3 md:mt-0">
          <button type="button" disabled={!deck.length} onClick={() => play(deck[0])} className="flex h-[52px] flex-1 items-center justify-center gap-2 bg-sage-600 px-7 text-[17px] font-semibold text-white hover:bg-sage-700 disabled:opacity-50 md:flex-none"><Play className="h-5 w-5 fill-current" />{l('Start watching', 'ابدأ المشاهدة')}</button>
          {kind !== 'saved' && <button type="button" onClick={again} aria-label={l('New order', 'رتّبها من جديد')} className="grid h-[52px] w-[52px] flex-none place-items-center border border-ink-200 text-ink-700 hover:border-ink-900"><Shuffle className="h-5 w-5" /></button>}
        </div>
      </div>
      <div className="hide-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={l('Type', 'النوع')}>
        <button type="button" aria-pressed={kind === ''} onClick={() => choose('')} className={chip(kind === '')}>{l('For you', 'لك')}</button>
        <button type="button" aria-pressed={kind === 'saved'} onClick={() => choose('saved')} className={chip(kind === 'saved')}><Heart className="h-4 w-4" />{l('Saved', 'المحفوظة')}{count > 0 && <span className="tabular-nums">{count}</span>}</button>
        {KINDS.map((c) => <button key={c.id} type="button" aria-pressed={kind === c.id} onClick={() => choose(c.id)} className={chip(kind === c.id)}>{l(c.en, c.ar)}</button>)}
      </div>
      {deck.length === 0 && <p className="mt-16 text-center text-[17px] text-ink-600">{l('Tap the heart on a clip and it will wait for you here.', 'المس القلب على أي مقطع وستجده هنا.')}</p>}
      <div className="mt-6 grid grid-cols-2 items-start gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 md:gap-x-5 xl:grid-cols-6">
        {deck.slice(0, shown).map((s, i) => {
          const name = KIND_BY_ID.get(s.kind);
          const title = s.title || (name ? l(name.en, name.ar) : '');
          return (
            <button key={s.id} type="button" onClick={(e) => play(s, e.currentTarget.firstElementChild ?? undefined)} className="group block text-start">
              <span className="relative block aspect-[9/16] overflow-hidden bg-cream-200">
                <img src={poster(s.id)} alt="" loading={i < 6 ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                {saved.includes(s.id) && <Heart aria-label={l('Saved', 'محفوظ')} className="absolute end-2 top-2 h-6 w-6 fill-terracotta-500 text-terracotta-500 [filter:drop-shadow(0_1px_3px_rgb(0_0_0/0.5))]" />}
              </span>
              <span className="mt-2 line-clamp-2 text-[15px] font-medium leading-snug text-ink-900"><bdi>{title}</bdi></span>
              <span className="mt-0.5 block truncate text-[14px] text-ink-500"><bdi>{s.channel}</bdi></span>
            </button>
          );
        })}
      </div>
      {deck.length > shown && <button type="button" onClick={() => setShown(shown + PAGE_SIZE)} className="btn-outline mx-auto mt-10 flex">{ar ? 'اعرض المزيد' : 'Show more'}</button>}
      {open && <ShortsPlayer key={open.v.id} list={open.list} start={open.start} from={from} saved={saved} onSave={toggleSaved} onMove={follow} onClose={close} />}
    </div>
  );
}
