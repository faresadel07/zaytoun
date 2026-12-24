/**
 * Recipe source. We use a string id prefix (`mdb-` or `fk-`) so the rest of the
 * app stays source-agnostic and routes stay simple.
 */
export type RecipeSource = 'mealdb' | 'forkify' | 'local';

export interface RecipeSummary {
  id: string;
  source: RecipeSource;
  title: string;
  image: string;
  category?: string;
  area?: string;
  readyInMinutes?: number;
  servings?: number;
  publisher?: string;
  hasVideo?: boolean;
  titleAr?: string;
  categoryAr?: string;
  areaAr?: string;
  /** Per serving. Set only when the recipe came with these values. */
  nutrition?: { calories: number; protein: number; carbs: number; fat: number };
  /** Where it opens, when that is not /recipe/<id>. */
  href?: string;
}

export interface Ingredient {
  name: string;
  measure?: string;
  original: string;
}

export interface Recipe extends RecipeSummary {
  instructions?: string;
  steps?: string[];
  ingredients?: Ingredient[];
  tags?: string[];
  youtube?: string;
  sourceUrl?: string;
  sourceName?: string;
  ingredientsAr?: Ingredient[];
  stepsAr?: string[];
}

export interface SearchResponse {
  results: RecipeSummary[];
  total: number;
}

/** Protein: 30 g or more. Light: 400 kcal or less. Quick: 20 minutes or less. */
export type RecipeGoal = 'protein' | 'light' | 'quick';

export interface SearchFilters {
  query?: string;
  category?: string;
  area?: string;
  goal?: RecipeGoal;
  number?: number;
  offset?: number;
}
