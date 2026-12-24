/**
 * Builds a training week from the profile.
 *
 *  - Split follows the number of days, so each muscle is trained about twice.
 *  - Weekly sets move towards a target per muscle, about 10 for growth (ACSM
 *    position stand, 2026), and never past the time the user has.
 *  - Load progresses by double progression over a four week block, and the
 *    fourth week is a lighter one.
 */
import { EXERCISES, EXERCISE_BY_ID, type Exercise, type Muscle, type Pattern } from './exercises';
import { TRAINING_WEEKDAYS, rng, type Level, type Profile } from './types';

export interface PlannedExercise { id: string; sets: number; low: number; high: number; restSec: number }
export interface Session { weekday: number; name: [en: string, ar: string]; items: PlannedExercise[]; minutes: number }
export interface TrainingWeek { sessions: Session[]; volume: Record<Muscle, number>; target: [number, number] }

interface Template { name: [string, string]; patterns: Pattern[] }
const T: Record<string, Template> = {
  fullA: { name: ['Full body A', 'جسم كامل أ'], patterns: ['squat', 'hpush', 'hpull', 'ham', 'side', 'core', 'curl', 'calf'] },
  fullB: { name: ['Full body B', 'جسم كامل ب'], patterns: ['hinge', 'vpush', 'vpull', 'lunge', 'tri', 'core', 'chest', 'calf'] },
  fullC: { name: ['Full body C', 'جسم كامل ج'], patterns: ['lunge', 'hpush', 'hpull', 'glute', 'rear', 'curl', 'tri', 'core'] },
  upperA: { name: ['Upper body A', 'الجزء العلوي أ'], patterns: ['hpush', 'hpull', 'vpush', 'vpull', 'curl', 'tri', 'side', 'chest'] },
  upperB: { name: ['Upper body B', 'الجزء العلوي ب'], patterns: ['vpull', 'hpush', 'hpull', 'side', 'tri', 'curl', 'chest', 'rear'] },
  lowerA: { name: ['Lower body A', 'الجزء السفلي أ'], patterns: ['squat', 'hinge', 'lunge', 'calf', 'core', 'ham', 'quad', 'glute'] },
  lowerB: { name: ['Lower body B', 'الجزء السفلي ب'], patterns: ['hinge', 'squat', 'glute', 'ham', 'calf', 'core', 'quad', 'lunge'] },
  push: { name: ['Push', 'دفع: صدر وكتف وترايسبس'], patterns: ['hpush', 'vpush', 'chest', 'side', 'tri', 'hpush', 'tri', 'core'] },
  pull: { name: ['Pull', 'سحب: ظهر وبايسبس'], patterns: ['vpull', 'hpull', 'rear', 'curl', 'hpull', 'curl', 'core', 'vpull'] },
};
const SPLITS: Record<Profile['trainDays'], string[]> = {
  0: [], 2: ['fullA', 'fullB'], 3: ['fullA', 'fullB', 'fullC'], 4: ['upperA', 'lowerA', 'upperB', 'lowerB'],
  5: ['upperA', 'lowerA', 'push', 'pull', 'lowerB'], 6: ['push', 'pull', 'lowerA', 'push', 'pull', 'lowerB'],
};
/** Without a gym there are few pulling moves, so home plans train the whole body every time. */
const HOME_SPLITS: typeof SPLITS = { ...SPLITS, 5: ['fullA', 'fullB', 'fullC', 'fullA', 'fullB'], 6: ['fullA', 'fullB', 'fullC', 'fullA', 'fullB', 'fullC'] };
const COUNT: Record<Profile['minutes'], number> = { 30: 4, 45: 6, 60: 7, 75: 8 };
const WEEKLY: Record<Level, [number, number]> = { beginner: [6, 12], intermediate: [9, 16], advanced: [11, 20] };
export const RANK: Record<Level, number> = { beginner: 1, intermediate: 2, advanced: 3 };
const BIG: Muscle[] = ['chest', 'back', 'shoulders', 'quads', 'hamstrings', 'glutes'];

/** What to do instead when no exercise of a pattern suits the user. */
const FALLBACK: Partial<Record<Pattern, Pattern[]>> = {
  squat: ['quad', 'glute', 'lunge'], lunge: ['glute', 'ham'], quad: ['lunge', 'glute'], hinge: ['ham', 'glute'], ham: ['hinge', 'glute'], vpull: ['hpull'],
  vpush: ['side', 'hpush'], side: ['vpush', 'hpush'], rear: ['hpull'], curl: ['hpull'], chest: ['hpush'], tri: ['hpush'], glute: ['hinge', 'lunge'],
};

export function options(p: Profile, pattern: Pattern): Exercise[] {
  return EXERCISES.filter((e) => e.pattern === pattern && e.places.includes(p.place) && e.level <= RANK[p.level] && !e.avoid.some((a) => p.limits.includes(a)));
}

export function sessionMinutes(items: PlannedExercise[]): number {
  const sec = items.reduce((s, i) => s + i.sets * (40 + i.restSec), 0);
  return Math.round(5 + sec / 60);
}

export function weeklyVolume(sessions: Session[]): Record<Muscle, number> {
  const v = Object.fromEntries((['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core'] as Muscle[]).map((m) => [m, 0])) as Record<Muscle, number>;
  for (const s of sessions) for (const i of s.items) {
    const e = EXERCISE_BY_ID.get(i.id);
    e?.main.forEach((m) => { v[m] += i.sets; });
    e?.also.forEach((m) => { v[m] += i.sets * 0.5; });
  }
  return v;
}

function prescribe(e: Exercise, p: Profile, first: boolean): PlannedExercise {
  const short = p.minutes === 30;
  const sets = e.compound && p.level !== 'beginner' && first && !short ? 4 : 3;
  const base = { id: e.id, sets };
  if (e.timed) return { ...base, low: 30, high: 60, restSec: 45 };
  if (e.jump === 0) return { ...base, low: 8, high: 20, restSec: short ? 60 : 75 };
  if (e.compound) return { ...base, low: first ? 6 : 8, high: first ? 10 : 12, restSec: short ? 75 : first ? 135 : 105 };
  return { ...base, low: 10, high: 15, restSec: short ? 45 : 60 };
}

export function planTraining(p: Profile, seed: number): TrainingWeek {
  const random = rng(seed + 17);
  const usedWeek = new Map<string, number>();
  const target = WEEKLY[p.level];
  const sessions: Session[] = (p.place === 'home' ? HOME_SPLITS : SPLITS)[p.trainDays].map((key, i) => {
    const t = T[key];
    const items: PlannedExercise[] = [];
    const inDay = new Set<string>();
    for (const wanted of t.patterns) {
      if (items.length >= COUNT[p.minutes]) break;
      let pick: Exercise | undefined;
      for (const pattern of [wanted, ...(FALLBACK[wanted] ?? [])]) {
        const free = options(p, pattern).filter((e) => !inDay.has(e.id));
        if (!free.length) continue;
        // Prefer lifts not used this week, then the ones that match the level.
        const score = (e: Exercise) => (usedWeek.get(e.id) ?? 0) * 3 - (e.level === RANK[p.level] ? 1 : 0) + (e.jump === 0 && p.place !== 'home' && !e.timed ? 2 : 0) + random() * 0.8;
        pick = free.map((e) => ({ e, s: score(e) })).sort((a, b) => a.s - b.s)[0].e;
        break;
      }
      if (!pick) continue;
      inDay.add(pick.id);
      usedWeek.set(pick.id, (usedWeek.get(pick.id) ?? 0) + 1);
      items.push(prescribe(pick, p, items.length < 2));
    }
    return { weekday: TRAINING_WEEKDAYS[p.trainDays][i], name: t.name, items, minutes: sessionMinutes(items) };
  });

  // Fit the clock first: trim sets from the end of the session.
  for (const s of sessions) {
    while (sessionMinutes(s.items) > p.minutes + 2) {
      const i = [...s.items].reverse().find((x) => x.sets > 2);
      if (i) i.sets -= 1; else if (s.items.length > 3) s.items.pop(); else break;
    }
  }
  // Then raise the big muscles that are short on sets, while time allows.
  for (let round = 0; round < 24; round++) {
    const v = weeklyVolume(sessions);
    const weak = BIG.filter((m) => v[m] < target[0]).sort((a, b) => v[a] - v[b]);
    let done = true;
    for (const m of weak) {
      const spot = sessions.flatMap((s) => s.items.map((i) => ({ s, i, e: EXERCISE_BY_ID.get(i.id)! })))
        .filter(({ s, i, e }) => e.main.includes(m) && i.sets < 5 && sessionMinutes(s.items) + (40 + i.restSec) / 60 <= p.minutes + 2)
        .sort((a, b) => a.i.sets - b.i.sets)[0];
      if (spot) { spot.i.sets += 1; done = false; break; }
    }
    if (done) break;
  }
  // Finally trim muscles that are far over the range. More sets there only add fatigue.
  for (let round = 0; round < 60; round++) {
    const v = weeklyVolume(sessions);
    const over = (Object.keys(v) as Muscle[]).filter((m) => v[m] > target[1]).sort((a, b) => v[b] - v[a]);
    const spots = sessions.flatMap((s) => s.items.map((i) => ({ s, i, e: EXERCISE_BY_ID.get(i.id)! })));
    let cut = false;
    for (const m of over) {
      const spot = spots.filter(({ s, i, e }) => e.main.includes(m) && (i.sets > 2 || (!e.compound && s.items.length > 4))
        && e.main.every((o) => v[o] - 1 >= target[0]))
        .sort((a, b) => Number(a.e.compound) - Number(b.e.compound) || b.i.sets - a.i.sets)[0];
      if (!spot) continue;
      if (spot.i.sets > 2) spot.i.sets -= 1; else spot.s.items.splice(spot.s.items.indexOf(spot.i), 1);
      cut = true;
      break;
    }
    if (!cut) break;
  }
  sessions.forEach((s) => { s.minutes = sessionMinutes(s.items); });
  return { sessions, volume: weeklyVolume(sessions), target };
}

export function exerciseSwaps(p: Profile, session: Session, id: string): Exercise[] {
  const e = EXERCISE_BY_ID.get(id);
  if (!e) return [];
  const inDay = new Set(session.items.map((i) => i.id));
  const same = options(p, e.pattern).filter((o) => !inDay.has(o.id));
  if (same.length >= 2) return same;
  return [...same, ...(FALLBACK[e.pattern] ?? []).flatMap((f) => options(p, f)).filter((o) => !inDay.has(o.id) && o.main.some((m) => e.main.includes(m)))];
}

/** Four week block: effort climbs, then a lighter week. */
export function blockWeek(week: 1 | 2 | 3 | 4): { rir: number; setFactor: number } {
  return week === 4 ? { rir: 4, setFactor: 0.6 } : { rir: 4 - week, setFactor: 1 };
}
export const setsInWeek = (sets: number, week: 1 | 2 | 3 | 4) => Math.max(1, Math.round(sets * blockWeek(week).setFactor));

export interface SetLog { kg: number; reps: number }
export type Advice = { kind: 'up' | 'hold' | 'down'; kg: number; reps: number };

/** Double progression: fill the rep range first, then add weight. */
export function nextLoad(i: PlannedExercise, last: SetLog[]): Advice | null {
  const e = EXERCISE_BY_ID.get(i.id);
  const sets = last.filter((s) => s.reps > 0);
  if (!e || !sets.length) return null;
  const kg = Math.max(...sets.map((s) => s.kg));
  const lowest = Math.min(...sets.map((s) => s.reps));
  if (sets.length >= Math.min(2, i.sets) && lowest >= i.high) {
    return e.jump && kg > 0 ? { kind: 'up', kg: kg + e.jump, reps: i.low } : { kind: 'up', kg, reps: lowest + (e.timed ? 5 : 1) };
  }
  if (lowest < i.low * 0.7 && kg > 0) return { kind: 'down', kg: Math.max(0, Math.round((kg * 0.92) * 2) / 2), reps: i.low };
  return { kind: 'hold', kg, reps: Math.min(i.high, lowest + (e.timed ? 5 : 1)) };
}
