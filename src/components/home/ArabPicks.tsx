import { ARAB_FIT_RECIPES } from '../../data/arab-fit-recipes';
import type { RecipeSummary } from '../../types/recipe';
import RecipeCard from '../RecipeCard';

const PICKS = ['af-maqluba', 'af-tabbouleh', 'af-sayadieh', 'af-molokhia', 'af-kofta', 'af-msabbaha', 'af-falafel', 'af-mujaddara'];
const RECIPES: RecipeSummary[] = PICKS.flatMap((id) => {
  const r = ARAB_FIT_RECIPES.find((x) => x.id === id);
  return r ? [{
    id: `fr-${r.id}`, source: 'local' as const, title: r.title, titleAr: r.titleAr, image: r.image, area: 'Arabic', areaAr: 'عربي', readyInMinutes: r.minutes, servings: r.servings,
    nutrition: { calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat },
  }] : [];
});

export default function ArabPicks() {
  return (
    <div className="rail gap-x-4 md:gap-x-6">
      {RECIPES.map((r) => <div key={r.id} className="w-[64vw] max-w-[290px] flex-none snap-start"><RecipeCard recipe={r} /></div>)}
    </div>
  );
}
