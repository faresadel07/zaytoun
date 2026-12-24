import { ARAB_FIT_RECIPES } from '../../data/arab-fit-recipes';
import type { RecipeSummary } from '../../types/recipe';
import RecipeCard from '../RecipeCard';

const PICKS = ['af-mansaf', 'af-musakhan', 'af-kofta', 'af-koshari', 'af-sayadieh', 'af-msabbaha', 'af-freekeh', 'af-falafel'];
const RECIPES: RecipeSummary[] = PICKS.flatMap((id) => {
  const r = ARAB_FIT_RECIPES.find((x) => x.id === id);
  return r ? [{
    id: `fr-${r.id}`, source: 'local' as const, title: r.title, titleAr: r.titleAr, image: r.image, area: 'Arabic', areaAr: 'عربي', readyInMinutes: r.minutes, servings: r.servings,
    nutrition: { calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat },
  }] : [];
});

export default function ArabPicks() {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 lg:grid-cols-4">
      {RECIPES.map((r) => <RecipeCard key={r.id} recipe={r} />)}
    </div>
  );
}
