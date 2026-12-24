import { useEffect, useState } from 'react';
import { searchRecipes } from '../api';
import { useL } from '../coach/ui/helpers';
import { searchesFor, type Short } from '../data/shorts';
import type { RecipeSummary } from '../types/recipe';
import RecipeCard from './RecipeCard';
import { Sheet } from './Sheet';

/** Recipes of this site for the dish in a clip. */
export default function CookIt({ short, onClose }: { short: Short; onClose: () => void }) {
  const { l } = useL();
  const [found, setFound] = useState<RecipeSummary[] | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all(searchesFor(short).map((query) => searchRecipes({ query, number: 6 }))).then((lists) => {
      const all = new Map(lists.flatMap((x) => x.results).map((r) => [r.id, r]));
      if (live) setFound([...all.values()].slice(0, 6));
    }, () => { if (live) setFound([]); });
    return () => { live = false; };
  }, [short]);

  return (
    <Sheet title={l('Cook it yourself', 'اطبخها بنفسك')} onClose={onClose}>
      {found === null ? (
        <div className="grid grid-cols-2 gap-4" aria-busy="true">{[0, 1, 2, 3].map((n) => <div key={n} className="aspect-[4/3] animate-pulse bg-cream-200" />)}</div>
      ) : found.length === 0 ? (
        <p className="py-8 text-center text-[16px] text-ink-600">{l('No recipe on the site is close to this clip.', 'لا توجد وصفة قريبة من هذا المقطع في الموقع.')}</p>
      ) : (
        <>
          <p className="mb-5 text-[16px] text-ink-600">{l('The closest recipes on Zaytoun, with ingredients and steps.', 'أقرب الوصفات لهذا المقطع في زيتون، بمقاديرها وخطواتها.')}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3">{found.map((r, i) => <RecipeCard key={r.id} recipe={r} index={i} />)}</div>
        </>
      )}
    </Sheet>
  );
}
