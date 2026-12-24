import { it } from 'vitest';
import { LOCAL_RECIPES } from '../src/data/local-recipes';
import { FITNESS_RECIPES } from '../src/data/fitness-recipes';
import { FAMOUS_DISHES, PALESTINIAN_DISHES } from '../src/data/arab-cuisine';
import { DRINKS } from '../src/data/drinks-library';
import { checkSheets, nutrition } from './recipe-pdf-cases';

it.each(['ar', 'en'] as const)('the files of our own recipes, sauces, dishes and drinks are complete, %s', (lang) => {
  const ar = lang === 'ar';
  checkSheets([
    ...LOCAL_RECIPES.map((r) => ({
      title: (ar && r.titleAr) || r.title, about: (ar && r.areaAr) || r.area, image: r.image, facts: ['4', '35'], nutrition,
      ingredients: ((ar && r.ingredientsAr) || r.ingredients || []).map((i) => `${i.measure ?? ''} ${i.name}`.trim()), steps: (ar && r.stepsAr) || r.steps || [],
    })),
    ...FITNESS_RECIPES.map((r) => ({ title: ar ? r.titleAr : r.title, image: r.image, facts: [`${r.servings}`], nutrition, ingredients: ar ? r.ingredientsAr : r.ingredients, steps: ar ? r.stepsAr : r.steps })),
    ...[...FAMOUS_DISHES, ...PALESTINIAN_DISHES, ...DRINKS].map((d) => ({
      title: (ar && d.nameAr) || d.name, about: (ar && d.originAr) || d.origin, story: (ar && d.storyAr) || d.story, image: 'x', facts: [],
      ingredients: (ar && d.ingredientsAr) || d.ingredients, steps: (ar && d.stepsAr) || d.steps,
    })),
  ], lang);
}, 60_000);
