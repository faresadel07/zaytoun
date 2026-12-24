import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { searchRecipes } from '../api';
import { CUISINES } from '../lib/constants';
import { useTranslation } from '../i18n';
import { arArea, arCategory } from '../i18n/data-translations';
import type { RecipeGoal } from '../types/recipe';
import ErrorState from '../components/ErrorState';
import RecipeCard from '../components/RecipeCard';
import { RecipeGridSkeleton } from '../components/Skeleton';
import SmartSearchInput from '../components/SmartSearchInput';

const PAGE = 24;
const GOALS: [id: RecipeGoal, en: string, ar: string][] = [
  ['protein', 'High protein', 'بروتين عالٍ'], ['light', 'Up to 400 kcal', 'حتى 400 سعرة'], ['quick', '20 minutes or less', '20 دقيقة أو أقل'],
];
const CATEGORIES = ['Arabic', 'Breakfast', 'Chicken', 'Beef', 'Lamb', 'Seafood', 'Vegetarian', 'Pasta', 'Side', 'Snack', 'Dessert', 'Drinks'];
const AR_NAMES: Record<string, string> = { Arabic: 'عربي', Beef: 'لحم', Lamb: 'خروف', Side: 'أطباق جانبية', Snack: 'سناك', Drinks: 'مشروبات', Seafood: 'سمك وبحري' };
const EN_NAMES: Record<string, string> = { Side: 'Sides', Snack: 'Snacks', Dessert: 'Desserts' };

export default function SearchPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const area = params.get('area') ?? '';
  const goal = GOALS.find((g) => g[0] === params.get('goal'))?.[0];
  const pages = Math.max(1, Math.min(60, Math.trunc(Number(params.get('page'))) || 1));

  // The box holds what is being typed; the address holds what was searched.
  const [draft, setDraft] = useState({ from: query, text: query });
  if (draft.from !== query) setDraft({ from: query, text: query });

  useEffect(() => { document.title = l('Recipes | Zaytoun', 'الوصفات | زيتون'); });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['search', query, category, area, goal, pages],
    queryFn: () => searchRecipes({ query, category, area, goal, number: pages * PAGE }),
    placeholderData: keepPreviousData,
  });

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: key === 'page', preventScrollReset: true });
  };
  const chip = (on: boolean) => `h-11 flex-none whitespace-nowrap border px-4 text-[15px] transition-colors ${on ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`;
  const filtered = Boolean(query || category || area || goal);

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{l('Recipes', 'الوصفات')}</h1>
      <div className="mt-5 border border-ink-200 px-4 focus-within:border-ink-900">
        <div className="flex min-h-14 items-center">
          <SmartSearchInput value={draft.text} onChange={(text) => setDraft({ from: query, text })} onSubmit={(q) => set('q', q)} placeholder={l('A dish or an ingredient', 'اسم طبق أو مكوّن')} />
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <div className="hide-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={l('Goal', 'الهدف')}>
          {GOALS.map(([id, en, arName]) => <button key={id} type="button" aria-pressed={goal === id} onClick={() => set('goal', goal === id ? null : id)} className={chip(goal === id)}>{l(en, arName)}</button>)}
          <select value={area} onChange={(e) => set('area', e.target.value)} aria-label={l('Cuisine', 'المطبخ')} className="h-11 flex-none border border-ink-200 bg-cream-50 px-3 text-[15px] text-ink-700">
            <option value="">{l('Every cuisine', 'كل المطابخ')}</option>
            {CUISINES.map((c) => <option key={c} value={c}>{l(c, arArea(c) ?? c)}</option>)}
          </select>
        </div>
        <div className="hide-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={l('Type', 'النوع')}>
          {CATEGORIES.map((c) => <button key={c} type="button" aria-pressed={category === c} onClick={() => set('category', category === c ? null : c)} className={chip(category === c)}>{l(EN_NAMES[c] ?? c, AR_NAMES[c] ?? arCategory(c) ?? c)}</button>)}
        </div>
      </div>

      <div className="mt-7 flex min-h-11 items-center justify-between gap-4 text-[15px] text-ink-500" aria-live="polite">
        <p>{data && (query ? l(`${data.total} results for "${query}"`, `${data.total} نتيجة لكلمة "${query}"`) : l(`${data.total} recipes`, `${data.total} وصفة`))}</p>
        {filtered && <button type="button" onClick={() => setParams({})} className="min-h-11 flex-none font-medium text-ink-900 underline underline-offset-4">{l('Clear', 'امسح الكل')}</button>}
      </div>

      <div className="mt-3">
        {isLoading && <RecipeGridSkeleton count={8} />}
        {isError && <ErrorState error={error} onRetry={() => refetch()} />}
        {data?.results.length === 0 && (
          <div className="border border-ink-100 px-6 py-14 text-center">
            <h2 className="text-xl font-semibold">{l('No recipe matches that', 'لا توجد وصفة بهذه المواصفات')}</h2>
            <p className="mt-2 text-[15px] text-ink-500">{l('Try one word, or remove a filter.', 'جرّب كلمة واحدة، أو أزل أحد الاختيارات.')}</p>
          </div>
        )}
        {data && data.results.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 xl:grid-cols-4">
            {data.results.map((r, i) => <RecipeCard key={r.id} recipe={r} index={i} />)}
          </div>
        )}
        {data && data.total > data.results.length && (
          <button type="button" onClick={() => set('page', String(pages + 1))} className="btn-outline mx-auto mt-10 flex">{l(`Show ${Math.min(PAGE, data.total - data.results.length)} more`, `اعرض ${Math.min(PAGE, data.total - data.results.length)} أخرى`)}</button>
        )}
      </div>
    </div>
  );
}
