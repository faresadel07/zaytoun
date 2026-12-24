import { Link, useViewTransitionState } from 'react-router-dom';
import { Heart, Play } from 'lucide-react';
import type { RecipeSummary } from '../types/recipe';
import { useFavorites } from '../hooks/useFavorites';
import { useTranslation } from '../i18n';
import { arArea, arCategory } from '../i18n/data-translations';
import { warmRecipe } from '../lib/warm';
import RecipeImage from './RecipeImage';

interface Props {
  recipe: RecipeSummary;
  /** Position in a grid: the first row loads at once, the rest when near. */
  index?: number;
  /** Beside another dish photo that already moves between pages. */
  still?: boolean;
}

export default function RecipeCard({ recipe: r, index = 9, still }: Props) {
  const { language, t } = useTranslation();
  const ar = language === 'ar';
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(r.id);
  const title = (ar && r.titleAr) || r.title;
  const kind = ar ? r.areaAr ?? arArea(r.area) ?? r.categoryAr ?? arCategory(r.category) : r.area ?? r.category;
  const facts = [
    kind,
    r.readyInMinutes ? (ar ? `${r.readyInMinutes} دقيقة` : `${r.readyInMinutes} min`) : undefined,
  ].filter(Boolean);
  const to = r.href ?? `/recipe/${r.id}`;
  const moving = useViewTransitionState(to) && !still;
  // The next page can show this photo at once, before its text arrives.
  const link = { to, viewTransition: true, state: { image: r.image }, onPointerEnter: warmRecipe, onPointerDown: warmRecipe };

  return (
    <article className="group relative">
      <Link {...link} style={moving ? { viewTransitionName: 'dish' } : undefined} className="relative block aspect-[4/3] overflow-hidden bg-cream-200" tabIndex={-1} aria-hidden>
        <RecipeImage src={r.image} alt="" eager={index < 4} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        {r.hasVideo && (
          <span className="absolute bottom-2 start-2 inline-flex h-7 items-center gap-1 bg-cream-50 px-2 text-[13px] font-medium text-ink-900">
            <Play className="h-3 w-3 fill-current" />{ar ? 'فيديو' : 'Video'}
          </span>
        )}
      </Link>
      <button
        type="button"
        onClick={() => toggleFavorite(r)}
        aria-pressed={fav}
        aria-label={`${fav ? t('common.removeFromFavorites') : t('common.saveToFavorites')}: ${title}`}
        className={`absolute end-0 top-0 grid h-11 w-11 place-items-center transition-colors ${fav ? 'bg-terracotta-500 text-white' : 'bg-cream-50/90 text-ink-900 hover:bg-cream-50'}`}
      >
        <Heart className="h-[18px] w-[18px]" fill={fav ? 'currentColor' : 'none'} strokeWidth={1.8} />
      </button>
      <h3 className="mt-3 text-[16px] font-semibold leading-snug text-ink-900 md:text-[17px]">
        <Link {...link} className="hover:text-sage-600">{title}</Link>
      </h3>
      <p className="mt-1 text-[14px] text-ink-500">{facts.join(ar ? '، ' : ', ')}</p>
      {r.nutrition && (
        <p className="mt-0.5 text-[14px] tabular-nums text-ink-600">
          {ar ? `${r.nutrition.calories} سعرة، ${Math.round(r.nutrition.protein)} غ بروتين` : `${r.nutrition.calories} kcal, ${Math.round(r.nutrition.protein)} g protein`}
        </p>
      )}
    </article>
  );
}
