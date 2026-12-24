/**
 * Everything the coach remembers, kept on this device only. One small external
 * store, so every tab of the plan reads the same data.
 */
import { useSyncExternalStore } from 'react';
import { EXERCISE_BY_ID } from './exercises';
import { planWeek, recipeById, type PlannedDay } from './meals';
import { learn, type WeighIn } from './progress';
import { computeTargets, type Targets } from './targets';
import { planTraining, type SetLog, type TrainingWeek } from './training';
import type { Profile, Slot } from './types';

const KEY = 'zaytoun:coach:v1';

export interface WorkoutLog { date: string; exerciseId: string; sets: SetLog[] }
export interface CoachState {
  profile: Profile;
  /** Set by the user from the progress tab, once enough weigh-ins exist. */
  tdee?: number;
  week: PlannedDay[];
  training: TrainingWeek;
  seed: number;
  /** First day of the four week training block. */
  blockStart: string;
  disliked: string[];
  /** date -> meals ticked, with the energy they had when ticked. */
  eaten: Record<string, Partial<Record<Slot, [kcal: number, protein: number, carbs: number, fat: number]>>>;
  water: Record<string, number>;
  workouts: WorkoutLog[];
  weights: WeighIn[];
  bought: string[];
  people: number;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = (v: unknown, list: readonly unknown[]) => list.includes(v);
const num = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

export const LIMITS = { age: [14, 90], heightCm: [120, 230], weightKg: [35, 250], bodyFat: [4, 60] } as const;

export function validProfile(v: unknown): v is Profile {
  if (!isObj(v)) return false;
  return oneOf(v.sex, ['male', 'female']) && num(v.age, ...LIMITS.age) && num(v.heightCm, ...LIMITS.heightCm) && num(v.weightKg, ...LIMITS.weightKg)
    && (v.bodyFat === undefined || num(v.bodyFat, ...LIMITS.bodyFat))
    && oneOf(v.goal, ['lose', 'recomp', 'maintain', 'gain']) && oneOf(v.pace, ['gentle', 'standard', 'fast']) && oneOf(v.lifestyle, ['seated', 'mixed', 'active'])
    && oneOf(v.trainDays, [0, 2, 3, 4, 5, 6]) && oneOf(v.minutes, [30, 45, 60, 75]) && oneOf(v.place, ['gym', 'dumbbells', 'home'])
    && oneOf(v.level, ['beginner', 'intermediate', 'advanced']) && Array.isArray(v.limits) && v.limits.every((x) => oneOf(x, ['knee', 'back', 'shoulder']))
    && oneOf(v.diet, ['all', 'vegetarian', 'vegan']) && Array.isArray(v.avoid) && v.avoid.every((x) => oneOf(x, ['dairy', 'gluten', 'nuts', 'egg', 'fish']))
    && oneOf(v.carbs, ['balanced', 'low']) && oneOf(v.mealsPerDay, [3, 4, 5]) && oneOf(v.maxMinutes, [0, 20, 35]) && typeof v.batch === 'boolean';
}

/** Rejects anything damaged or written by another version, instead of crashing the page. */
export function parseState(raw: string | null): CoachState | null {
  if (!raw) return null;
  try {
    const s: unknown = JSON.parse(raw);
    if (!isObj(s) || !validProfile(s.profile) || !Array.isArray(s.week) || s.week.length !== 7 || !isObj(s.training)) return null;
    const state = s as unknown as CoachState;
    const mealsOk = state.week.every((d) => Array.isArray(d.meals) && d.meals.length > 0 && isObj(d.target) && d.meals.every((m) => Array.isArray(m.sides) && recipeById(m.recipeId)));
    const trainingOk = Array.isArray(state.training.sessions) && isObj(state.training.volume)
      && state.training.sessions.every((x) => Array.isArray(x.items) && x.items.every((i) => EXERCISE_BY_ID.has(i.id)));
    const base = {
      seed: num(state.seed, 0, 2 ** 32) ? state.seed : 1,
      blockStart: typeof state.blockStart === 'string' ? state.blockStart : '2026-01-01',
      disliked: Array.isArray(state.disliked) ? state.disliked : [], eaten: isObj(state.eaten) ? state.eaten : {}, water: isObj(state.water) ? state.water : {},
      workouts: Array.isArray(state.workouts) ? state.workouts.filter((w) => isObj(w) && Array.isArray(w.sets)) : [],
      weights: Array.isArray(state.weights) ? state.weights.filter((w) => isObj(w) && num(w.kg, 20, 400) && /^\d{4}-\d\d-\d\d$/.test(String(w.date))) : [],
      bought: Array.isArray(state.bought) ? state.bought : [], people: num(state.people, 1, 8) ? state.people : 1,
    };
    const fixed = { ...state, ...base } as CoachState;
    // A recipe or exercise was removed from the library: rebuild that part only.
    if (!mealsOk) fixed.week = planWeek(fixed.profile, targetsOf(fixed), fixed.seed, new Set(fixed.disliked));
    if (!trainingOk) fixed.training = planTraining(fixed.profile, fixed.seed);
    return fixed;
  } catch {
    return null;
  }
}

let state: CoachState | null = typeof localStorage === 'undefined' ? null : parseState(localStorage.getItem(KEY));
const listeners = new Set<() => void>();

export function setState(next: CoachState | null) {
  state = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY);
  } catch { /* storage is full or blocked: the plan still works for this visit */ }
  listeners.forEach((l) => l());
}
export const update = (fn: (s: CoachState) => Partial<CoachState>) => { if (state) setState({ ...state, ...fn(state) }); };

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { state = parseState(e.newValue); listeners.forEach((l) => l()); }
  });
}
export function useCoach(): CoachState | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => null);
}

export const targetsOf = (s: Pick<CoachState, 'profile' | 'tdee'>): Targets => computeTargets(s.profile, s.tdee);
const newSeed = () => Math.floor(Math.random() * 1e9);

/** Creates the plan, or rebuilds it for a changed profile while keeping the history. */
export function createPlan(profile: Profile, today: string) {
  const seed = newSeed();
  const old = state;
  const disliked = old?.disliked ?? [];
  const energyChanged = !old || (['sex', 'lifestyle', 'trainDays', 'minutes'] as const).some((k) => old.profile[k] !== profile[k]);
  const tdee = energyChanged ? undefined : old?.tdee;
  const t = computeTargets(profile, tdee);
  const trainingChanged = !old || (['trainDays', 'minutes', 'place', 'level'] as const).some((k) => old.profile[k] !== profile[k]) || old.profile.limits.join() !== profile.limits.join();
  const weights = [...(old?.weights ?? []).filter((w) => w.date !== today), { date: today, kg: profile.weightKg }];
  setState({
    profile, tdee, seed, disliked, weights,
    week: planWeek(profile, t, seed, new Set(disliked)),
    training: trainingChanged ? planTraining(profile, seed) : old.training,
    blockStart: trainingChanged ? today : old.blockStart,
    eaten: old?.eaten ?? {}, water: old?.water ?? {}, workouts: old?.workouts ?? [], bought: [], people: old?.people ?? 1,
  });
}

/** New meals for the week. Locked meals stay. */
export function refreshWeek() {
  update((s) => {
    const seed = newSeed();
    return { seed, bought: [], week: planWeek(s.profile, targetsOf(s), seed, new Set(s.disliked), s.week) };
  });
}

/** Weekly block position, 1 to 4, repeating. */
export function blockWeekOf(start: string, today: string): 1 | 2 | 3 | 4 {
  const days = Math.max(0, Math.round((Date.parse(today) - Date.parse(start)) / 86_400_000));
  return ((Math.floor(days / 7) % 4) + 1) as 1 | 2 | 3 | 4;
}

/** What the weigh-ins say about real expenditure, or null when it is too early. */
export function learnedOf(s: CoachState) {
  const t = targetsOf(s);
  const days = Object.values(s.eaten).map((d) => Object.values(d).reduce((a, m) => a + (m?.[0] ?? 0), 0));
  // A day with only one meal ticked says nothing about real intake.
  const full = days.filter((k) => k > t.average.kcal * 0.6);
  const eaten = full.length >= 7 ? full.reduce((a, b) => a + b, 0) / full.length : t.average.kcal;
  const formula = computeTargets(s.profile).tdee;
  const result = learn(s.weights, eaten, formula);
  return result && { ...result, eaten: Math.round(eaten), fromLog: full.length >= 7, formula };
}

export function lastSets(s: CoachState, exerciseId: string, before: string): WorkoutLog | null {
  return s.workouts.filter((w) => w.exerciseId === exerciseId && w.date < before && w.sets.some((x) => x.reps > 0)).sort((a, b) => b.date.localeCompare(a.date))[0] ?? null;
}
