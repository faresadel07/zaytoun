/**
 * Everything the coach remembers, kept on this device. src/account copies it to
 * the account of someone who signed in. One small external
 * store, so every tab of the plan reads the same data.
 */
import { useSyncExternalStore } from 'react';
import { EXERCISE_BY_ID } from './exercises';
import { UNWANTED } from './diet';
import { adaptWeek, choicesLeft, planWeek, putDay, recipeById, repairDay, type PlannedDay, type PlannedMeal } from './meals';
import { extraMacros, validExtra, type Extra } from './outside';
import { learn, type WeighIn } from './progress';
import { SPLITS, splitOf } from './splits';
import { computeTargets, type Targets } from './targets';
import { planTraining, weeklyVolume, type SetLog, type TrainingWeek } from './training';
import { BUDGETS, ZERO, type Macros, type Profile, type Slot } from './types';

export const COACH_KEY = 'zaytoun:coach:v1';
const KEY = COACH_KEY;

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
  /** date -> food that was not in the plan. */
  extras?: Record<string, Extra[]>;
  /** Today after a change: the meals that are left, with new amounts. */
  fix?: { date: string; meals: PlannedMeal[]; skipped: Slot[] };
  workouts: WorkoutLog[];
  weights: WeighIn[];
  bought: string[];
  people: number;
  /** When the plan itself last changed, not the log. Decides between two devices that both changed it. */
  edited?: number;
}
/** The plan itself, apart from what is ticked and logged on it. */
export const PLAN_KEYS = ['profile', 'tdee', 'week', 'training', 'seed', 'blockStart', 'disliked', 'people'] as const;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const oneOf = (v: unknown, list: readonly unknown[]) => list.includes(v);
const num = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

export const LIMITS = { age: [14, 90], heightCm: [120, 230], weightKg: [35, 250], bodyFat: [4, 60] } as const;

export function validProfile(v: unknown): v is Profile {
  if (!isObj(v)) return false;
  return oneOf(v.sex, ['male', 'female']) && num(v.age, ...LIMITS.age) && num(v.heightCm, ...LIMITS.heightCm) && num(v.weightKg, ...LIMITS.weightKg)
    && (v.bodyFat === undefined || num(v.bodyFat, ...LIMITS.bodyFat))
    && oneOf(v.goal, ['lose', 'recomp', 'maintain', 'gain']) && (v.bulk === undefined || oneOf(v.bulk, ['lean', 'clean', 'dirty'])) && oneOf(v.pace, ['gentle', 'standard', 'fast']) && oneOf(v.lifestyle, ['seated', 'mixed', 'active'])
    && oneOf(v.trainDays, [0, 2, 3, 4, 5, 6]) && oneOf(v.minutes, [30, 45, 60, 75]) && oneOf(v.place, ['gym', 'dumbbells', 'home'])
    && (v.split === undefined || oneOf(v.split, SPLITS))
    && oneOf(v.level, ['beginner', 'intermediate', 'advanced']) && Array.isArray(v.limits) && v.limits.every((x) => oneOf(x, ['knee', 'back', 'shoulder']))
    && oneOf(v.diet, ['all', 'vegetarian', 'vegan']) && Array.isArray(v.avoid) && v.avoid.every((x) => oneOf(x, ['dairy', 'gluten', 'nuts', 'egg', 'fish']))
    && (v.without === undefined || (Array.isArray(v.without) && v.without.every((x) => oneOf(x, UNWANTED))))
    && (v.budget === undefined || oneOf(v.budget, BUDGETS)) && (v.repeat === undefined || oneOf(v.repeat, ['same', 'few', 'daily']))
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
      extras: isObj(state.extras) ? Object.fromEntries(Object.entries(state.extras).map(([d, list]) => [d, Array.isArray(list) ? list.filter(validExtra) : []])) : {},
      fix: isObj(state.fix) && Array.isArray(state.fix.meals) && Array.isArray(state.fix.skipped) && state.fix.meals.every((m) => Array.isArray(m.sides) && recipeById(m.recipeId)) ? state.fix : undefined,
      workouts: Array.isArray(state.workouts) ? state.workouts.filter((w) => isObj(w) && Array.isArray(w.sets)) : [],
      weights: Array.isArray(state.weights) ? state.weights.filter((w) => isObj(w) && num(w.kg, 20, 400) && /^\d{4}-\d\d-\d\d$/.test(String(w.date))) : [],
      bought: Array.isArray(state.bought) ? state.bought : [], people: num(state.people, 1, 8) ? state.people : 1, edited: num(state.edited, 0, 1e14) ? state.edited : undefined,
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
  const old = state;
  if (next && old !== next && (!old || PLAN_KEYS.some((k) => old[k] !== next?.[k]))) next = { ...next, edited: Date.now() };
  state = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY);
  } catch { /* storage is full or blocked: the plan still works for this visit */ }
  listeners.forEach((l) => l());
}
export const update = (fn: (s: CoachState) => Partial<CoachState>) => { if (state) setState({ ...state, ...fn(state) }); };

export const subscribeCoach = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** Reads the device again, after the account wrote to it. */
export function reloadCoach() { state = parseState(localStorage.getItem(KEY)); listeners.forEach((l) => l()); }

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { state = parseState(e.newValue); listeners.forEach((l) => l()); }
  });
}
export function useCoach(): CoachState | null {
  return useSyncExternalStore(subscribeCoach, () => state, () => null);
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
  const trainingChanged = !old || (['trainDays', 'minutes', 'place', 'level'] as const).some((k) => old.profile[k] !== profile[k]) || splitOf(old.profile) !== splitOf(profile) || old.profile.limits.join() !== profile.limits.join();
  const weights = [...(old?.weights ?? []).filter((w) => w.date !== today), { date: today, kg: profile.weightKg }];
  setState({
    profile, tdee, seed, disliked, weights,
    week: planWeek(profile, t, seed, new Set(disliked)),
    training: trainingChanged ? planTraining(profile, seed) : old.training,
    blockStart: trainingChanged ? today : old.blockStart,
    extras: old?.extras ?? {}, eaten: old?.eaten ?? {}, water: old?.water ?? {}, workouts: old?.workouts ?? [], bought: [], people: old?.people ?? 1,
  });
}

/** New meals for the week. Locked meals stay. */
export function refreshWeek() {
  update((s) => {
    const seed = newSeed();
    return { seed, bought: [], week: planWeek(s.profile, targetsOf(s), seed, new Set(s.disliked), s.week) };
  });
}

/** New food rules: only the meals that break them change. Null when too few recipes would be left. */
export function setFoodRules(rules: Pick<Profile, 'avoid' | 'without'>): number | null {
  if (!state) return null;
  const s = state;
  const profile = { ...s.profile, ...rules };
  const disliked = new Set(s.disliked);
  if (choicesLeft(profile, disliked) < 4) return null;
  const { week, changed } = adaptWeek(profile, s.week, newSeed(), disliked);
  setState({ ...s, profile, week, fix: undefined, bought: changed ? [] : s.bought });
  return changed;
}

/** Puts a chosen day in the week and keeps next-day leftovers in step with it. */
export function replaceDay(day: PlannedDay, never?: string) {
  update((s) => {
    const disliked = never ? [...new Set([...s.disliked, never])] : s.disliked;
    const week = putDay(s.profile, s.week, day, new Set(disliked));
    const daily = !s.profile.repeat || s.profile.repeat === 'daily';
    return { disliked, fix: undefined, week: s.profile.batch && daily ? adaptWeek(s.profile, week, s.seed, new Set(disliked)).week : week };
  });
}

/** Keeps a meal when the week is made again, on every day that has it if the plan repeats. */
export function toggleLock(weekday: number, slot: Slot) {
  update((s) => {
    const at = (d: PlannedDay) => d.meals.find((m) => m.slot === slot);
    const meal = at(s.week[weekday]);
    const all = s.profile.repeat === 'same' || s.profile.repeat === 'few';
    return { week: s.week.map((d) => (d.weekday === weekday || (all && at(d)?.recipeId === meal?.recipeId) ? { ...d, meals: d.meals.map((m) => (m.slot === slot ? { ...m, locked: !meal?.locked } : m)) } : d)) };
  });
}

export function replaceExercise(weekday: number, from: string, to: string) {
  const old = EXERCISE_BY_ID.get(from); const next = EXERCISE_BY_ID.get(to);
  if (!old || !next) return;
  // The rep range follows the kind of move: holds in seconds, bodyweight moves with more reps.
  const range = next.timed ? { low: 30, high: 60 } : next.jump === 0 ? { low: 8, high: 20 } : old.timed || old.jump === 0 ? { low: 8, high: 12 } : {};
  update((s) => {
    const sessions = s.training.sessions.map((x) => (x.weekday === weekday ? { ...x, items: x.items.map((i) => (i.id === from ? { ...i, id: to, ...range } : i)) } : x));
    return { training: { ...s.training, sessions, volume: weeklyVolume(sessions) } };
  });
}

export const mealsToday = (s: CoachState, today: string, weekday: number): PlannedMeal[] => (s.fix?.date === today ? s.fix.meals : s.week[weekday].meals);

/** Everything eaten on a date, in the plan or outside it. */
export function eatenOn(s: CoachState, date: string): Macros {
  const total = { ...ZERO };
  for (const m of Object.values(s.eaten[date] ?? {})) if (m) { total.kcal += m[0]; total.protein += m[1]; total.carbs += m[2]; total.fat += m[3]; }
  for (const x of s.extras?.[date] ?? []) { const m = extraMacros(x); total.kcal += m.kcal; total.protein += m.protein; total.carbs += m.carbs; total.fat += m.fat; }
  return total;
}

/** Food outside the plan or a skipped meal: the rest of today is worked out again. */
export function changeToday(today: string, weekday: number, change: { extras?: Extra[]; skipped?: Slot[] }) {
  update((s) => {
    const extras = { ...s.extras, [today]: change.extras ?? s.extras?.[today] ?? [] };
    const skipped = change.skipped ?? (s.fix?.date === today ? s.fix.skipped : []);
    if (!extras[today].length && !skipped.length) return { extras, fix: undefined };
    const eaten = s.eaten[today] ?? {};
    const done = new Set(Object.keys(eaten) as Slot[]);
    // A meal already eaten keeps the amounts it was eaten with.
    const now = s.fix?.date === today ? s.fix.meals : [];
    const day = { ...s.week[weekday], meals: s.week[weekday].meals.map((m) => (done.has(m.slot) ? now.find((x) => x.slot === m.slot) ?? m : m)) };
    const meals = repairDay(s.profile, day, done, new Set(skipped), eatenOn({ ...s, extras }, today), new Set(s.disliked));
    return { extras, fix: { date: today, meals, skipped } };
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
  const days = Object.keys(s.eaten).map((d) => eatenOn(s, d).kcal);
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
