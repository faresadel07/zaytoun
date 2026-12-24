import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import { catalogue } from '../api/catalogue';
import ErrorState from '../components/ErrorState';
import RecipeCard from '../components/RecipeCard';
import { RecipeGridSkeleton } from '../components/Skeleton';
import { COOKING_CHANNELS } from '../data/cooking-channels';
import { useTranslation } from '../i18n';
import { CHANNEL_AR } from '../i18n/data-translations';

const PAGE = 24;
const KINDS: [id: string, en: string, ar: string][] = [
  ['Arabic', 'Arab', 'عربي'], ['Chicken', 'Chicken', 'دجاج'], ['Beef', 'Beef', 'لحم'], ['Seafood', 'Fish', 'سمك وبحري'], ['Vegetarian', 'Vegetarian', 'نباتي'], ['Dessert', 'Desserts', 'حلويات'],
];

export default function VideosPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [kind, setKind] = useState('');
  const [shown, setShown] = useState(PAGE);
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['videos'], queryFn: async () => (await catalogue()).filter((e) => e.item.hasVideo) });
  const list = (data ?? []).filter((e) => !kind || e.cats.includes(kind));

  useEffect(() => { document.title = l('Recipe videos | Zaytoun', 'فيديوهات الوصفات | زيتون'); });

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{l('Recipe videos', 'فيديوهات الوصفات')}</h1>
      <p className="mt-2 text-[16px] text-ink-600">{l('Every recipe here comes with a video of someone cooking it.', 'مع كل وصفة هنا فيديو يريك طريقة طبخها.')}</p>
      <div className="hide-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={l('Type', 'النوع')}>
        {KINDS.map(([id, en, arName]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => { setKind(kind === id ? '' : id); setShown(PAGE); }} className={`h-11 flex-none whitespace-nowrap border px-4 text-[15px] ${kind === id ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{l(en, arName)}</button>)}
      </div>
      <p className="mt-6 text-[15px] text-ink-500" aria-live="polite">{data && l(`${list.length} videos`, `${list.length} فيديو`)}</p>
      <div className="mt-4">
        {isLoading && <RecipeGridSkeleton count={8} />}
        {isError && <ErrorState error={error} onRetry={() => refetch()} />}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 xl:grid-cols-4">{list.slice(0, shown).map((e, i) => <RecipeCard key={e.item.id} recipe={e.item} index={i} />)}</div>
        {list.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-outline mx-auto mt-10 flex">{l('Show more', 'اعرض المزيد')}</button>}
      </div>

      <h2 className="mt-16 text-2xl font-semibold md:mt-20 md:text-3xl">{l('Cooking channels', 'قنوات طبخ')}</h2>
      <ul className="mt-5 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
        {COOKING_CHANNELS.map((c) => (
          <li key={c.id} className="border-t border-ink-100"><a href={c.url} target="_blank" rel="noopener noreferrer" className="group block py-4"><span className="flex items-center justify-between gap-3 text-[17px] font-semibold group-hover:text-sage-600"><bdi>{c.name}</bdi><ExternalLink className="h-4 w-4 flex-none text-ink-400" /></span><span className="mt-1 block text-[15px] leading-relaxed text-ink-600">{ar ? CHANNEL_AR[c.id] : c.blurb}</span></a></li>
        ))}
      </ul>
    </div>
  );
}
