/**
 * Daily energy and macro targets.
 *
 *  - BMR: Mifflin-St Jeor, or Katch-McArdle when body fat is known.
 *  - Expenditure: lifestyle multiplier plus the training sessions counted
 *    separately, so exercise is never counted twice.
 *  - Protein: 1.4 to 2.0 g/kg for people who train (ISSN position stand, 2017),
 *    at the upper end in a deficit. Uses an adjusted weight when BMI is over 30.
 *  - Gaining: surplus by type and experience, see BULK.
 *  - Training days carry more carbohydrate; the weekly average is unchanged.
 */
import { TRAINING_WEEKDAYS, type Bulk, type Goal, type Macros, type Pace, type Profile } from './types';

export const KCAL_PER_KG = 7700;
const LIFESTYLE = { seated: 1.3, mixed: 1.45, active: 1.65 } as const;
const LOSS_PCT: Record<Pace, number> = { gentle: 0.4, standard: 0.6, fast: 0.9 };
const GAIN_PCT = { beginner: 0.1, intermediate: 0.07, advanced: 0.05 } as const;

/**
 * Surplus over maintenance for each kind of bulk, and the most weight it may add
 * in a week as a share of body weight.
 *
 *  - lean and clean stay inside the published advice: 5 to 20% over maintenance,
 *    0.25 to 0.5% of body weight a week, less with experience
 *    (Iraki 2019, Helms 2023).
 *  - dirty goes past it on purpose, up to the 4000 kJ a day older textbooks give
 *    people who struggle to gain (Slater 2019). Studies show the extra is mostly fat.
 */
export const BULK: Record<Bulk, { surplus: Record<Profile['level'], number>; weekly: number }> = {
  lean: { surplus: { beginner: 0.1, intermediate: 0.07, advanced: 0.05 }, weekly: 0.0035 },
  clean: { surplus: { beginner: 0.15, intermediate: 0.12, advanced: 0.08 }, weekly: 0.005 },
  dirty: { surplus: { beginner: 0.25, intermediate: 0.22, advanced: 0.18 }, weekly: 0.01 },
};
const MAX_SURPLUS = 950;

export type Notice = 'minor' | 'underweight' | 'floor' | 'capped' | 'doctor' | 'slower' | 'untrained' | 'fewmeals';

export interface Targets {
  bmr: number;
  tdee: number;
  /** The goal actually applied, after the safety rules. */
  goal: Goal;
  /** The kind of bulk actually applied. */
  bulk?: Bulk;
  average: Macros;
  trainingDay: Macros;
  restDay: Macros;
  fibre: number;
  waterL: number;
  bmi: number;
  weeklyChangeKg: number;
  notices: Notice[];
}

export function bmrOf(p: Profile): number {
  if (p.bodyFat && p.bodyFat >= 4 && p.bodyFat <= 60) {
    return 370 + 21.6 * p.weightKg * (1 - p.bodyFat / 100);
  }
  return 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
}

/** A dirty bulk adds mostly fat, so it is not planned where extra fat does harm, or without training. */
export function dirtyBlock(p: Profile): 'minor' | 'untrained' | 'weight' | null {
  if (p.age < 18) return 'minor';
  if (p.trainDays === 0) return 'untrained';
  const high = p.bodyFat ? p.bodyFat >= (p.sex === 'male' ? 25 : 35) : p.weightKg / (p.heightCm / 100) ** 2 >= 30;
  return high || p.age >= 65 ? 'weight' : null;
}

/** Energy above maintenance for a kind of bulk. */
function surplusOf(p: Profile, kind: Bulk, tdee: number): number {
  const b = BULK[kind];
  // Without training there is no experience to scale by, so the most careful step is used.
  const share = b.surplus[p.trainDays ? p.level : 'advanced'];
  return Math.min(tdee * share, (b.weekly * p.weightKg * KCAL_PER_KG) / 7, MAX_SURPLUS);
}

export const energyFloor = (p: Profile) => (p.sex === 'male' ? 1500 : 1200);

function split(kcal: number, protein: number, fat: number): Macros {
  const carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4);
  return { kcal: Math.round(kcal), protein: Math.round(protein), carbs: Math.round(carbs), fat: Math.round(fat) };
}

/** `learnedTdee` replaces the formula once real weigh-ins exist. */
export function computeTargets(p: Profile, learnedTdee?: number): Targets {
  const notices: Notice[] = [];
  const m = p.heightCm / 100;
  const bmi = p.weightKg / (m * m);
  const bmr = bmrOf(p);
  const sessions = p.trainDays * 4 * p.weightKg * (p.minutes / 60);
  const tdee = learnedTdee ?? bmr * LIFESTYLE[p.lifestyle] + sessions / 7;

  let goal = p.goal;
  if (goal === 'lose' || goal === 'recomp') {
    if (p.age < 18) { goal = 'maintain'; notices.push('minor'); }
    else if (bmi < 18.5) { goal = 'maintain'; notices.push('underweight'); }
  }
  let bulk = goal === 'gain' ? p.bulk : undefined;
  if (bulk === 'dirty' && dirtyBlock(p)) { bulk = 'clean'; notices.push('slower'); }
  if (goal === 'gain' && p.trainDays === 0) notices.push('untrained');
  if (bmi >= 35 || p.age >= 65) notices.push('doctor');

  let kcal = tdee;
  if (goal === 'lose') {
    const wanted = (LOSS_PCT[p.pace] / 100) * p.weightKg * KCAL_PER_KG / 7;
    if (wanted > tdee * 0.25) notices.push('capped');
    kcal = tdee - Math.min(wanted, tdee * 0.25);
  } else if (goal === 'recomp') kcal = tdee * 0.92;
  else if (bulk) kcal = tdee + surplusOf(p, bulk, tdee);
  else if (goal === 'gain') kcal = tdee * (1 + GAIN_PCT[p.level] + (p.pace === 'fast' ? 0.03 : p.pace === 'gentle' ? -0.02 : 0));
  const floor = energyFloor(p);
  if (kcal < floor) { kcal = floor; notices.push('floor'); }

  // Past about 1000 kcal a meal the plates get too big to finish.
  if (bulk && kcal / p.mealsPerDay > 1000) notices.push('fewmeals');

  const healthy = 25 * m * m;
  const refKg = bmi > 30 ? healthy + 0.4 * (p.weightKg - healthy) : p.weightKg;
  const trains = p.trainDays > 0;
  const perKg = goal === 'lose' || goal === 'recomp' ? (trains ? 2 : 1.6) : goal === 'gain' ? (trains ? (bulk ? 2 : 1.8) : 1.4) : trains ? 1.6 : 1.2;
  const protein = Math.min(refKg * perKg, (kcal * 0.35) / 4);
  const fat = p.carbs === 'low'
    ? (kcal * 0.75 - protein * 4) / 9
    : Math.max(refKg * 0.7, (kcal * (bulk === 'dirty' ? 0.3 : 0.28)) / 9);

  const rest = 7 - p.trainDays;
  let swing = trains && rest > 0 && p.carbs !== 'low' ? 0.12 : 0;
  if (kcal * (1 - (swing * p.trainDays) / 7) < floor) swing = 0;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    goal,
    bulk,
    average: split(kcal, protein, fat),
    trainingDay: split(kcal * (1 + (swing * rest) / 7), protein, fat),
    restDay: split(kcal * (1 - (swing * p.trainDays) / 7), protein, fat),
    fibre: Math.round((kcal / 1000) * 14),
    waterL: Math.round((p.weightKg * 0.033 + (trains ? 0.4 : 0)) * 10) / 10,
    bmi: Math.round(bmi * 10) / 10,
    weeklyChangeKg: Math.round((((kcal - tdee) * 7) / KCAL_PER_KG) * 100) / 100,
    notices,
  };
}

export const isTrainingDay = (p: Profile, weekday: number) => TRAINING_WEEKDAYS[p.trainDays].includes(weekday);
export const targetFor = (p: Profile, t: Targets, weekday: number) =>
  p.trainDays === 0 ? t.average : isTrainingDay(p, weekday) ? t.trainingDay : t.restDay;
