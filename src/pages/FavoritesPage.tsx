import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchRecipes } from '../api';
import AccountHint from '../components/AccountHint';
import RecipeCard from '../components/RecipeCard';
import { useFavorites } from '../hooks/useFavorites';
import { useTranslation } from '../i18n';

const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">{children}</div>;

export default function FavoritesPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const { favorites, clear } = useFavorites();
  const empty = favorites.length === 0;
  const { data } = useQuery({ queryKey: ['favorite-ideas'], queryFn: () => searchRecipes({ category: 'Arabic', goal: 'protein', number: 4 }), enabled: empty });

  useEffect(() => { document.title = l('Saved recipes | Zaytoun', 'المفضلة | زيتون'); });

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold md:text-4xl">{l('Saved', 'المفضلة')}</h1>
        {!empty && <button type="button" onClick={() => { if (confirm(l('Remove every saved recipe?', 'هل تريد حذف كل الوصفات المحفوظة؟'))) clear(); }} className="min-h-11 text-[15px] font-medium text-ink-600 underline underline-offset-4 hover:text-ink-900">{l('Remove all', 'احذف الكل')}</button>}
      </div>
      {empty ? (
        <>
          <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed text-ink-600">{l('Tap the heart on any recipe and it stays here.', 'اضغط القلب على أي وصفة فتبقى هنا.')}</p>
          <Link to="/recipes" className="btn-primary mt-6">{l('Browse recipes', 'تصفح الوصفات')}</Link>
          {data && data.results.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-5 text-2xl font-semibold">{l('Start with these', 'ابدأ بهذه')}</h2>
              <Grid>{data.results.map((r, i) => <RecipeCard key={r.id} recipe={r} index={i} />)}</Grid>
            </section>
          )}
        </>
      ) : <div className="mt-7"><Grid>{favorites.map((r, i) => <RecipeCard key={r.id} recipe={r} index={i} />)}</Grid></div>}
      <AccountHint to="/favorites" className="mt-14" title={['Saved on another device?', 'حفظت وصفات على جهاز آخر؟']} text={['Sign in and your saved recipes are the same everywhere.', 'ادخل بحسابك فتصير مفضلتك واحدة على كل أجهزتك.']} />
    </div>
  );
}
