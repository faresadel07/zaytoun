/**
 * Per-recipe nutrition estimate.
 *
 * Each ingredient line becomes a known item and a weight (coach/ingredients),
 * then its values per 100 g are added up and divided by the servings. The
 * result is an estimate: lines we cannot read are counted, not guessed.
 */

import { isNotFood, parseIngredient } from '../coach/ingredients';
import { COOKED, VALUES } from '../coach/ingredient-values';
import type { Macro } from '../data/nutrition-db';
import type { Ingredient } from '../types/recipe';

export interface NutritionEstimate extends Macro {
  /** Total grams of ingredients matched (for the whole recipe). */
  matchedGrams: number;
  /** Number of ingredient lines matched. */
  matchedItems: number;
  /** Number of ingredient lines we could not parse or match. */
  unmatchedItems: number;
}

export function calculateRecipeNutrition(
  ingredients: Ingredient[] | string[],
  servings: number,
): NutritionEstimate {
  const lines = ingredients
    .map((i) => (typeof i === 'string' ? i : i.original || ''))
    .filter(Boolean);

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalGrams = 0;
  let matched = 0;
  let unmatched = 0;

  for (const line of lines) {
    const p = parseIngredient(line);
    if (!p) {
      // Water, skewers and section titles are not missing data.
      if (!isNotFood(line)) unmatched += 1;
      continue;
    }
    const [kcal, protein, carbs, fat] = (p.cooked ? COOKED[p.item.id] : undefined) ?? VALUES[p.item.id] ?? [0, 0, 0, 0];
    const factor = p.grams / 100;
    totalCalories += kcal * factor;
    totalProtein += protein * factor;
    totalCarbs += carbs * factor;
    totalFat += fat * factor;
    totalGrams += p.grams;
    matched += 1;
  }

  const denom = Math.max(1, servings);
  return {
    calories: Math.round(totalCalories / denom),
    protein: Math.round((totalProtein / denom) * 10) / 10,
    carbs: Math.round((totalCarbs / denom) * 10) / 10,
    fat: Math.round((totalFat / denom) * 10) / 10,
    matchedGrams: Math.round(totalGrams),
    matchedItems: matched,
    unmatchedItems: unmatched,
  };
}

/**
 * Returns the confidence of the estimate as a fraction of matched lines.
 * Higher means more ingredients were recognized.
 */
export function nutritionConfidence(est: NutritionEstimate): number {
  const total = est.matchedItems + est.unmatchedItems;
  if (total === 0) return 0;
  return est.matchedItems / total;
}

/** What the site shows for one serving. Nothing when too few lines were understood: wrong numbers are worse than none. */
export function recipeNutrition(ingredients: Parameters<typeof calculateRecipeNutrition>[0], servings: number, known?: Macro): (Macro & { estimated: boolean }) | undefined {
  if (known) return known.calories > 0 ? { ...known, estimated: false } : undefined;
  const guess = calculateRecipeNutrition(ingredients, servings);
  return guess.calories > 0 && nutritionConfidence(guess) >= 0.7 ? { calories: guess.calories, protein: guess.protein, carbs: guess.carbs, fat: guess.fat, estimated: true } : undefined;
}
