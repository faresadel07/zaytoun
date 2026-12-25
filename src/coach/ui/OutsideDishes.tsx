import { Link } from 'react-router-dom';
import RecipeImage from '../../components/RecipeImage';
import type { Profile } from '../types';
import { useL } from './helpers';
import { useOutside } from './useOutside';

/** Dishes fetched from TheMealDB for this person. Ideas only: they carry no numbers, so the plan does not count them. */
export default function OutsideDishes({ profile }: { profile: Profile }) {
  const { ar, l } = useL();
  const outside = useOutside(profile);
  if (!outside?.fits.length) return null;
  // Arabic readers first see the dishes that have an Arabic name.
  const list = ar ? [...outside.fits].sort((a, b) => Number(!!b.titleAr) - Number(!!a.titleAr)) : outside.fits;
  return (
    <section className="border-t border-ink-100 py-6">
      <h2 className="text-lg font-semibold">{l('From outside Zaytoun', 'من خارج زيتون')}</h2>
      <p className="mt-1 max-w-[60ch] text-[15px] leading-relaxed text-ink-500">
        {l('Just fetched from ', 'وصلت الآن من ')}<a href="https://www.themealdb.com" target="_blank" rel="noopener noreferrer" className="font-medium text-ink-900 underline underline-offset-4"><bdi>TheMealDB</bdi></a>
        {l(', and they suit what you eat. Extra ideas: your plan does not count them.', '، وتناسب ما تأكله. أفكار إضافية لا تدخل في حساب خطتك.')}
      </p>
      <ul className="hide-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:px-0">
        {list.slice(0, 10).map((r) => (
          <li key={r.id} className="w-[38vw] max-w-[170px] flex-none snap-start md:w-auto md:max-w-none">
            <Link to={`/recipe/${r.id}`} className="block">
              <span className="relative block aspect-square overflow-hidden bg-cream-200"><RecipeImage src={r.image} alt="" className="absolute inset-0 h-full w-full object-cover" /></span>
              <span className="mt-2 block text-[13px] text-ink-500">{(ar ? r.areaAr : r.area) ?? ''}</span>
              <span className="line-clamp-2 text-[15px] font-medium leading-snug text-ink-900"><bdi>{(ar && r.titleAr) || r.title}</bdi></span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
