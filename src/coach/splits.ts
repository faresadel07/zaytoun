/**
 * Training systems: how the muscles are shared between the days of the week.
 * The user picks one, or lets the number of days decide.
 */
import type { Pattern } from './exercises';
import type { Profile, Split } from './types';

export interface Template { name: [string, string]; short: [string, string]; patterns: Pattern[] }
export const TEMPLATES = {
  fullA: { name: ['Full body A', 'جسم كامل أ'], short: ['Full body', 'كامل'], patterns: ['squat', 'hpush', 'hpull', 'ham', 'side', 'core', 'curl', 'calf'] },
  fullB: { name: ['Full body B', 'جسم كامل ب'], short: ['Full body', 'كامل'], patterns: ['hinge', 'vpush', 'vpull', 'lunge', 'tri', 'core', 'chest', 'calf'] },
  fullC: { name: ['Full body C', 'جسم كامل ج'], short: ['Full body', 'كامل'], patterns: ['lunge', 'hpush', 'hpull', 'glute', 'rear', 'curl', 'tri', 'core'] },
  upperA: { name: ['Upper body A', 'الجزء العلوي أ'], short: ['Upper', 'علوي'], patterns: ['hpush', 'hpull', 'vpush', 'vpull', 'curl', 'tri', 'side', 'chest'] },
  upperB: { name: ['Upper body B', 'الجزء العلوي ب'], short: ['Upper', 'علوي'], patterns: ['vpull', 'hpush', 'hpull', 'side', 'tri', 'curl', 'chest', 'rear'] },
  lowerA: { name: ['Lower body A', 'الجزء السفلي أ'], short: ['Lower', 'سفلي'], patterns: ['squat', 'hinge', 'lunge', 'calf', 'core', 'ham', 'quad', 'glute'] },
  lowerB: { name: ['Lower body B', 'الجزء السفلي ب'], short: ['Lower', 'سفلي'], patterns: ['hinge', 'squat', 'glute', 'ham', 'calf', 'core', 'quad', 'lunge'] },
  push: { name: ['Push', 'دفع: صدر وكتف وترايسبس'], short: ['Push', 'دفع'], patterns: ['hpush', 'vpush', 'chest', 'side', 'tri', 'hpush', 'tri', 'core'] },
  pull: { name: ['Pull', 'سحب: ظهر وبايسبس'], short: ['Pull', 'سحب'], patterns: ['vpull', 'hpull', 'rear', 'curl', 'hpull', 'curl', 'core', 'vpull'] },
  legsA: { name: ['Legs', 'أرجل'], short: ['Legs', 'أرجل'], patterns: ['squat', 'hinge', 'lunge', 'calf', 'ham', 'core', 'quad', 'glute'] },
  legsB: { name: ['Legs', 'أرجل'], short: ['Legs', 'أرجل'], patterns: ['hinge', 'squat', 'glute', 'ham', 'calf', 'core', 'quad', 'lunge'] },
  chestBack: { name: ['Chest and back', 'صدر وظهر'], short: ['Chest and back', 'صدر وظهر'], patterns: ['hpush', 'vpull', 'chest', 'hpull', 'hpush', 'hpull', 'core', 'vpull'] },
  shouldersArms: { name: ['Shoulders and arms', 'كتف وذراع'], short: ['Shoulders and arms', 'كتف وذراع'], patterns: ['vpush', 'curl', 'tri', 'side', 'rear', 'curl', 'tri', 'core'] },
  chest: { name: ['Chest', 'صدر'], short: ['Chest', 'صدر'], patterns: ['hpush', 'hpush', 'chest', 'chest', 'core', 'hpush', 'core'] },
  back: { name: ['Back', 'ظهر'], short: ['Back', 'ظهر'], patterns: ['vpull', 'hpull', 'hpull', 'vpull', 'rear', 'core', 'hpull'] },
  shoulders: { name: ['Shoulders', 'كتف'], short: ['Shoulders', 'كتف'], patterns: ['vpush', 'side', 'rear', 'vpush', 'core', 'rear', 'core'] },
  arms: { name: ['Arms', 'ذراع: بايسبس وترايسبس'], short: ['Arms', 'ذراع'], patterns: ['curl', 'tri', 'curl', 'tri', 'curl', 'tri', 'core'] },
  chestTri: { name: ['Chest and triceps', 'صدر وترايسبس'], short: ['Chest and triceps', 'صدر وترايسبس'], patterns: ['hpush', 'hpush', 'chest', 'tri', 'tri', 'chest', 'core'] },
  backBi: { name: ['Back and biceps', 'ظهر وبايسبس'], short: ['Back and biceps', 'ظهر وبايسبس'], patterns: ['vpull', 'hpull', 'curl', 'hpull', 'curl', 'vpull', 'core'] },
  legsShoulders: { name: ['Legs and shoulders', 'أرجل وكتف'], short: ['Legs and shoulders', 'أرجل وكتف'], patterns: ['squat', 'vpush', 'hinge', 'side', 'ham', 'rear', 'calf', 'quad'] },
} satisfies Record<string, Template>;
type Key = keyof typeof TEMPLATES;
type Days = Profile['trainDays'];

const FULL: Record<Days, Key[]> = {
  0: [], 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['fullA', 'fullB', 'fullC', 'fullA'],
  5: ['fullA', 'fullB', 'fullC', 'fullA', 'fullB'], 6: ['fullA', 'fullB', 'fullC', 'fullA', 'fullB', 'fullC'],
};
/** A missing number of days means the system does not work with it. */
const WEEKS: Record<Exclude<Split, 'auto'>, Partial<Record<Days, Key[]>>> = {
  full: FULL,
  upperlower: {
    2: ['upperA', 'lowerA'], 3: ['upperA', 'lowerA', 'fullC'], 4: ['upperA', 'lowerA', 'upperB', 'lowerB'],
    5: ['upperA', 'lowerA', 'upperB', 'lowerB', 'fullC'], 6: ['upperA', 'lowerA', 'upperB', 'lowerB', 'upperA', 'lowerA'],
  },
  ppl: {
    3: ['push', 'pull', 'legsA'], 4: ['push', 'pull', 'legsA', 'fullB'], 5: ['push', 'pull', 'legsA', 'upperB', 'lowerB'],
    6: ['push', 'pull', 'legsA', 'push', 'pull', 'legsB'],
  },
  arnold: {
    3: ['chestBack', 'shouldersArms', 'legsA'], 4: ['chestBack', 'shouldersArms', 'legsA', 'fullB'], 5: ['chestBack', 'shouldersArms', 'legsA', 'upperB', 'lowerB'],
    6: ['chestBack', 'shouldersArms', 'legsA', 'chestBack', 'shouldersArms', 'legsB'],
  },
  bro: {
    3: ['chestTri', 'backBi', 'legsShoulders'], 4: ['chestTri', 'backBi', 'legsA', 'shoulders'], 5: ['chest', 'back', 'legsA', 'shoulders', 'arms'],
    6: ['chest', 'back', 'legsA', 'shoulders', 'arms', 'legsB'],
  },
};
/** Each muscle about twice a week, whatever the number of days. */
const AUTO: Record<Days, Key[]> = { ...FULL, 4: WEEKS.upperlower[4]!, 5: ['upperA', 'lowerA', 'push', 'pull', 'lowerB'], 6: WEEKS.ppl[6]! };

export const SPLITS: Split[] = ['auto', 'full', 'upperlower', 'ppl', 'arnold', 'bro'];
export const SPLIT_NAME: Record<Split, [string, string]> = {
  auto: ['Choose for me', 'اختر لي الأنسب'],
  full: ['Full body', 'جسم كامل (فل بودي)'],
  upperlower: ['Upper / Lower', 'علوي وسفلي (أبر لور)'],
  ppl: ['Push Pull Legs', 'دفع وسحب وأرجل (بوش بول ليج)'],
  arnold: ['Arnold split', 'أرنولد سبليت'],
  bro: ['Bro split', 'عضلة كل يوم (برو سبليت)'],
};
export const SPLIT_ABOUT: Record<Split, [string, string]> = {
  auto: ['We match it to your number of days. Best if you are new.', 'نرتبها حسب عدد أيامك. الأفضل إن كنت جديدًا.'],
  full: ['You train your whole body every time. Simple, and good for beginners.', 'تمرّن جسمك كله في كل مرة. بسيط ومناسب للمبتدئ.'],
  upperlower: ['One day for chest, back, shoulders and arms. The next day for legs and glutes.', 'يوم للصدر والظهر والكتف والذراع، ويوم للأرجل والأرداف.'],
  ppl: ['Push day: chest, shoulders and triceps. Pull day: back and biceps. Then a leg day.', 'يوم دفع للصدر والكتف والترايسبس، ويوم سحب للظهر والبايسبس، ويوم للأرجل.'],
  arnold: ['Chest with back, then shoulders with arms, then legs. Suits people with experience.', 'يوم صدر مع ظهر، ويوم كتف مع ذراع، ويوم أرجل. يناسب من عنده خبرة.'],
  bro: ['One or two muscles a day, trained hard, then a long rest for them. Suits people with experience.', 'كل يوم عضلة أو عضلتان بتركيز عالٍ، ثم راحة طويلة لها. يناسب من عنده خبرة.'],
};

type Asked = Pick<Profile, 'trainDays' | 'place' | 'split'>;

/** Why a system cannot be used. Without weights there are too few pulling moves to fill days of their own. */
export function splitBlock(split: Split, p: Asked): 'days' | 'weights' | null {
  if (split === 'auto' || p.trainDays === 0) return null;
  if (p.place === 'home' && split !== 'full' && split !== 'upperlower') return 'weights';
  return WEEKS[split][p.trainDays] ? null : 'days';
}

/** The system in use. A choice that no longer fits the days or the place falls back to ours. */
export const splitOf = (p: Asked): Split => (p.split && !splitBlock(p.split, p) ? p.split : 'auto');

export function splitWeek(p: Asked): Template[] {
  const split = splitOf(p);
  const keys = split !== 'auto' ? WEEKS[split][p.trainDays] : p.place === 'home' && p.trainDays > 4 ? FULL[p.trainDays] : AUTO[p.trainDays];
  return (keys ?? []).map((key) => TEMPLATES[key]);
}
