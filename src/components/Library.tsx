import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useTranslation } from '../i18n';
import RecipeImage from './RecipeImage';
import { Sheet } from './Sheet';
import YouTubeEmbed from './YouTubeEmbed';

const PAGE = 24;

export interface LibraryItem {
  /** Also the address of the item: /drinks#drink-matcha opens it. */
  id: string;
  title: string;
  sub?: string;
  image?: string;
  groups: string[];
  /** Everything the search box looks through, in both languages. */
  words: string;
}

export interface LibraryGroup {
  id: string;
  label: string;
  /** A set list, shown in this order. */
  items?: string[];
}

interface Props {
  title: string;
  intro: string;
  searchLabel?: string;
  items: LibraryItem[];
  groups: LibraryGroup[];
  detail: (id: string) => ReactNode;
  /** Plain rows, for things we have no true picture of. */
  rows?: boolean;
  /** Tall pictures, for book covers. */
  portrait?: boolean;
  children?: ReactNode;
}

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** One page layout for every collection: search, filter, a card grid, and details in a sheet. */
export default function Library({ title, intro, searchLabel, items, groups, detail, rows, portrait, children }: Props) {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(() => groups.find((g) => `#${g.id}` === location.hash)?.id ?? '');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => { document.title = `${title} | ${ar ? 'زيتون' : 'Zaytoun'}`; }, [title, ar]);

  const chosen = groups.find((g) => g.id === group);
  const inGroup = chosen?.items
    ? chosen.items.flatMap((id) => items.find((x) => x.id === id) ?? [])
    : items.filter((x) => !group || x.groups.includes(group));
  const words = plain(query).split(/\s+/).filter(Boolean);
  const found = words.length ? inGroup.filter((x) => { const text = plain(`${x.title} ${x.words}`); return words.every((w) => text.includes(w)); }) : inGroup;
  const open = items.find((x) => `#${x.id}` === location.hash);

  const show = (id: string) => navigate({ hash: id, search: location.search }, { state: { inPage: true } });
  // Back closes the sheet; from a shared link there is nothing to go back to.
  const close = () => {
    if ((location.state as { inPage?: boolean } | null)?.inPage) navigate(-1);
    else navigate({ hash: '', search: location.search }, { replace: true });
  };

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{title}</h1>
      <p className="mt-2 max-w-prose-wide text-[16px] leading-relaxed text-ink-600">{intro}</p>

      {searchLabel && <label className="mt-5 flex h-14 items-center gap-3 border border-ink-200 px-4 focus-within:border-ink-900">
        <Search className="h-5 w-5 flex-none text-ink-400" aria-hidden />
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} placeholder={searchLabel} aria-label={searchLabel} className="h-full w-full min-w-0 bg-transparent text-[16px] text-ink-900 outline-none placeholder:text-ink-400" />
      </label>}

      <div className="hide-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={l('Filter', 'تصفية')}>
        {groups.map((g) => (
          <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => { setGroup(group === g.id ? '' : g.id); setShown(PAGE); }} className={`h-11 flex-none whitespace-nowrap border px-4 text-[15px] transition-colors ${group === g.id ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{g.label}</button>
        ))}
      </div>

      {(searchLabel || groups.length > 0) && <p className="mt-6 text-[15px] text-ink-500" aria-live="polite">
        {found.length ? l(`${found.length} of ${items.length}`, `${found.length} من ${items.length}`) : l('Nothing matches that. Try one word, or remove the filter.', 'لا نتيجة. جرّب كلمة واحدة، أو أزل التصفية.')}
      </p>}

      {rows ? (
        <ul className="mt-3 grid gap-x-10 md:grid-cols-2">
          {found.slice(0, shown).map((x) => (
            <li key={x.id} className="border-t border-ink-100">
              <button type="button" onClick={() => show(x.id)} className="block w-full py-4 text-start hover:text-sage-600"><span className="block text-[17px] font-semibold">{x.title}</span><span className="mt-1 block text-[15px] text-ink-500">{x.sub}</span></button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 md:gap-y-9 xl:grid-cols-4">
          {found.slice(0, shown).map((x, i) => (
            <li key={x.id}>
              <button type="button" onClick={() => show(x.id)} className="group block w-full text-start">
                <span className={`relative block overflow-hidden bg-cream-200 ${portrait ? 'aspect-[3/4]' : 'aspect-video'}`}><RecipeImage src={x.image} alt="" eager={i < 4} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></span>
                <span className="mt-3 block text-[16px] font-semibold leading-snug group-hover:text-sage-600 md:text-[17px]">{x.title}</span>
                {x.sub && <span className="mt-1 line-clamp-2 text-[14px] leading-snug text-ink-500">{x.sub}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {found.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-outline mx-auto mt-10 flex">{l('Show more', 'اعرض المزيد')}</button>}

      {children}
      {open && <Sheet key={open.id} title={open.title} onClose={close}>{detail(open.id)}</Sheet>}
    </div>
  );
}

interface DetailProps {
  title: string;
  videoId?: string;
  image?: string;
  /** Paragraphs. */
  text: (string | undefined)[];
  facts?: [label: string, value?: string | number][];
  lists?: { title: string; items?: string[]; ordered?: boolean }[];
  /** Name of a place: adds map and video searches. */
  place?: string;
  children?: ReactNode;
}

/** What a sheet shows for one item of a library. */
export function LibraryDetail({ title, videoId, image, text, facts = [], lists = [], place, children }: DetailProps) {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const known = facts.filter(([, value]) => value);
  return (
    <div className="space-y-6">
      {videoId && <YouTubeEmbed url={`https://www.youtube.com/watch?v=${videoId}`} title={title} />}
      {!videoId && image && <div className="relative aspect-video overflow-hidden bg-cream-200"><RecipeImage src={image} alt="" eager className="absolute inset-0 h-full w-full object-cover" /></div>}
      {text.some(Boolean) && <div className="space-y-3 text-[16px] leading-relaxed text-ink-700">{text.filter(Boolean).map((p) => <p key={p}>{p}</p>)}</div>}
      {known.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-6 border-t border-ink-100 sm:grid-cols-3">
          {known.map(([label, value]) => <div key={label} className="border-b border-ink-100 py-3"><dt className="text-[14px] text-ink-500">{label}</dt><dd className="mt-0.5 text-[16px] font-medium">{value}</dd></div>)}
        </dl>
      )}
      {lists.map(({ title: heading, items, ordered }) => {
        if (!items?.length) return null;
        const List = ordered ? 'ol' : 'ul';
        return (
          <section key={heading}>
            <h3 className="text-lg font-semibold">{heading}</h3>
            <List className="mt-2 text-[16px] leading-relaxed text-ink-700">
              {items.map((x, i) => <li key={`${i}-${x}`} className="flex gap-3 border-t border-ink-100 py-2.5">{ordered && <span className="w-5 flex-none font-semibold tabular-nums text-sage-600">{i + 1}</span>}<span className="min-w-0">{x}</span></li>)}
            </List>
          </section>
        );
      })}
      {place && (
        <div className="flex flex-wrap gap-3">
          <a className="btn-outline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}>{ar ? 'افتح الخريطة' : 'Open the map'}</a>
          {!videoId && <a className="btn-outline" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${place} food`)}`}>{ar ? 'ابحث عن فيديو' : 'Find a video'}</a>}
        </div>
      )}
      {children}
    </div>
  );
}
