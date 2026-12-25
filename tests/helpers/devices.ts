import { EXERCISE_BY_ID } from '../../src/coach/exercises';
import { planWeek, recipeById } from '../../src/coach/meals';
import { parseState, type CoachState } from '../../src/coach/store';
import { computeTargets } from '../../src/coach/targets';
import { planTraining } from '../../src/coach/training';
import { DEFAULT_PROFILE } from '../../src/coach/ui/helpers';
import type { Profile } from '../../src/coach/types';
import type { StoredFavorite } from '../../src/hooks/useFavorites';
import type { DeviceData, PlanRecord } from '../../src/account/records';
import type { Device, Meta } from '../../src/account/sync';

export function plan(seed: number, edited: number, more: Partial<Profile> = {}): CoachState {
  const profile = { ...DEFAULT_PROFILE, ...more };
  return parseState(JSON.stringify({
    profile, seed, week: planWeek(profile, computeTargets(profile), seed, new Set()), training: planTraining(profile, seed), blockStart: '2026-12-01',
    disliked: [], eaten: {}, water: {}, extras: {}, workouts: [], weights: [{ date: '2026-12-01', kg: profile.weightKg }], bought: [], people: 1, edited,
  }))!;
}
export const card = (id: string, at: number): StoredFavorite => ({ id, source: 'local', title: `Dish ${id}`, titleAr: 'طبق', image: '/arab-fit/mansaf.webp', at });

/** A browser: text in a drawer, exactly as localStorage keeps it. */
export class Phone implements Device {
  drawer = new Map<string, string>();
  built = 0;
  unknown = false;
  full = false;
  readMeta() { return JSON.parse(this.drawer.get('meta') ?? 'null') as Meta | null; }
  writeMeta(m: Meta | null) { this.put('meta', m); }
  private put(k: string, v: unknown) {
    if (this.full) throw new Error('quota');
    if (v === null) this.drawer.delete(k); else this.drawer.set(k, JSON.stringify(v));
  }
  read(): DeviceData {
    return { coach: parseState(this.drawer.get('coach') ?? null), cards: JSON.parse(this.drawer.get('cards') ?? 'null') as StoredFavorite[] | null, shorts: JSON.parse(this.drawer.get('shorts') ?? 'null') as string[] | null };
  }
  write(d: DeviceData) { this.put('coach', d.coach); this.put('cards', d.cards); this.put('shorts', d.shorts); }
  knows(p: PlanRecord) { return !this.unknown && p.week.every((d) => d.meals.every((m) => recipeById(m.recipeId))) && p.training.sessions.every((x) => x.items.every((i) => EXERCISE_BY_ID.has(i.id))); }
  repair(c: CoachState) { return parseState(JSON.stringify(c)); }

  get coach() { return this.read().coach!; }
  edit(fn: (c: CoachState) => Partial<CoachState>) { const c = this.coach; this.put('coach', { ...c, ...fn(c) }); }
  start(d: Partial<DeviceData>) { this.write({ coach: null, cards: null, shorts: null, ...d }); return this; }
}
