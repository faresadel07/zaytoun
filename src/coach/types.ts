/** Shared types for the coach: one profile drives nutrition and training. */

export type Goal = 'lose' | 'recomp' | 'maintain' | 'gain';
/** How fast someone wants to gain: little fat, balanced, or as fast as is sensible. */
export type Bulk = 'lean' | 'clean' | 'dirty';
export type Pace = 'gentle' | 'standard' | 'fast';
export type Lifestyle = 'seated' | 'mixed' | 'active';
export type Place = 'gym' | 'dumbbells' | 'home';
export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Limit = 'knee' | 'back' | 'shoulder';
export type Diet = 'all' | 'vegetarian' | 'vegan';
export type Allergen = 'dairy' | 'gluten' | 'nuts' | 'egg' | 'fish';
/** Single foods some people react to or simply do not eat. */
export type Unwanted = 'sesame' | 'soy' | 'shellfish' | 'legumes' | 'spicy' | 'mushroom' | 'eggplant' | 'redmeat' | 'chicken' | 'coconut' | 'avocado';

export type Split = 'auto' | 'full' | 'upperlower' | 'ppl' | 'arnold' | 'bro';

/** Dollars for one person's food in a month. 0 means open. */
export type Budget = 0 | 100 | 200 | 300;
export const BUDGETS: readonly Budget[] = [100, 200, 300, 0];
/** How often the meals change: one day repeated, two days in turn, or new meals every day. */
export type Repeat = 'same' | 'few' | 'daily';

export interface Profile {
  sex: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFat?: number;
  goal: Goal;
  /** Only with the goal 'gain'. Missing in plans made before the question existed. */
  bulk?: Bulk;
  pace: Pace;
  lifestyle: Lifestyle;
  trainDays: 0 | 2 | 3 | 4 | 5 | 6;
  /** Missing in plans made before the question existed, which means auto. */
  split?: Split;
  minutes: 30 | 45 | 60 | 75;
  place: Place;
  level: Level;
  limits: Limit[];
  diet: Diet;
  avoid: Allergen[];
  without?: Unwanted[];
  carbs: 'balanced' | 'low';
  mealsPerDay: 3 | 4 | 5;
  /** Missing in plans made before the question existed, which means open. */
  budget?: Budget;
  /** Missing means daily. */
  repeat?: Repeat;
  /** 0 means no limit. */
  maxMinutes: 0 | 20 | 35;
  /** Cook dinner once, eat it again for lunch the next day. */
  batch: boolean;
  /** Shows the day as iftar, late meal and suhoor. */
  ramadan?: boolean;
}

export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type Slot = 'breakfast' | 'lunch' | 'dinner' | 'snack1' | 'snack2';
export const MACRO_KEYS = ['kcal', 'protein', 'carbs', 'fat'] as const;
export const ZERO: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };

/** Week days follow Date.getDay(): 0 is Sunday. */
export const TRAINING_WEEKDAYS: Record<Profile['trainDays'], number[]> = {
  0: [],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 6],
  6: [0, 1, 2, 3, 4, 6],
};

/** Small seedable generator, so the same seed always gives the same plan. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
