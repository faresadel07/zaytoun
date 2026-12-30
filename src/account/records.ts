/**
 * Turns what the device keeps into the records of an account and back, and joins
 * two devices that changed things apart. Nothing here talks to anything.
 */
import type { CoachState } from '../coach/store';
import type { StoredFavorite } from '../hooks/useFavorites';
import type { Slot } from '../coach/types';
import { canonical, isObj, isRecord, type Json, type Patch, type Records } from '../../shared/account';

/** Null means the device holds none of it, which is not the same as holding an empty list. */
export interface DeviceData { coach: CoachState | null; cards: StoredFavorite[] | null; shorts: string[] | null }
export type Parts = Record<string, Records>;
/** For each part, a fingerprint of every record as the account had it when the two last agreed. */
export type Shadow = Record<string, Record<string, string>>;
export type Side = 'mine' | 'theirs';

type DayRecord = { eaten?: CoachState['eaten'][string]; water?: number; extras?: NonNullable<CoachState['extras']>[string]; sets?: Record<string, CoachState['workouts'][number]['sets']>; kg?: number };
export type PlanRecord = Pick<CoachState, 'profile' | 'tdee' | 'week' | 'training' | 'seed' | 'blockStart' | 'disliked' | 'people'> & { edited: number };

/** 53 bits (cyrb53): enough to notice a change without keeping a second copy. */
export function print(v: unknown): string {
  const s = canonical(v);
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export const printAll = (parts: Parts): Shadow => Object.fromEntries(Object.entries(parts).map(([id, r]) => [id, Object.fromEntries(Object.entries(r).map(([k, v]) => [k, print(v)]))]));

/** Without fields that are undefined, as the server will see it. */
const plain = (v: unknown) => JSON.parse(JSON.stringify(v)) as Json;

/** Which of the three things on the device a record belongs to. */
export const ownerOf = (part: string, key: string): keyof DeviceData => (part !== 'saved' ? 'coach' : key === 'shorts' ? 'shorts' : 'cards');

export function toParts({ coach, cards, shorts }: DeviceData): Parts {
  const parts: Parts = {};
  // A record the server would refuse stays on the device, instead of holding up all the others.
  const put = (part: string, key: string, value: unknown) => {
    const v = plain(value);
    if (isRecord(part, key, v)) (parts[part] ??= {})[key] = v;
  };
  if (coach) {
    const { profile, tdee, week, training, seed, blockStart, disliked, people } = coach;
    put('plan', 'main', { profile, tdee, week, training, seed, blockStart, disliked, people, edited: coach.edited ?? 0 } satisfies PlanRecord);
    if (coach.fix) put('plan', 'fix', coach.fix);
    put('plan', 'bought', coach.bought);
    const days = new Map<string, DayRecord>();
    const day = (d: string) => days.get(d) ?? days.set(d, {}).get(d)!;
    for (const [d, v] of Object.entries(coach.eaten)) if (v && Object.keys(v).length) day(d).eaten = v;
    for (const [d, v] of Object.entries(coach.water)) if (v) day(d).water = v;
    for (const [d, v] of Object.entries(coach.extras ?? {})) if (v.length) day(d).extras = v;
    for (const w of coach.workouts) if (w.sets.some((x) => x.reps > 0)) (day(w.date).sets ??= {})[w.exerciseId] = w.sets;
    for (const w of coach.weights) day(w.date).kg = w.kg;
    for (const [d, v] of days) put(d.slice(0, 7), d, v);
  }
  for (const c of cards ?? []) put('saved', `r:${c.id}`, c);
  if (shorts) put('saved', 'shorts', shorts);
  return parts;
}

export function fromParts(parts: Parts): DeviceData {
  const { plan = {}, saved = {}, ...months } = parts;
  const main = plan.main as unknown as PlanRecord | undefined;
  let coach: CoachState | null = null;
  if (main) {
    coach = { ...main, edited: main.edited || undefined, eaten: {}, water: {}, extras: {}, workouts: [], weights: [], bought: (plan.bought ?? []) as string[] };
    if (plan.fix) coach.fix = plan.fix as unknown as CoachState['fix'];
    for (const [d, r] of Object.values(months).flatMap((m) => Object.entries(m)).sort(([a], [b]) => a.localeCompare(b))) {
      const v = r as unknown as DayRecord;
      if (v.eaten) coach.eaten[d] = v.eaten;
      if (v.water) coach.water[d] = v.water;
      if (v.extras) coach.extras![d] = v.extras;
      if (v.kg !== undefined) coach.weights.push({ date: d, kg: v.kg });
      for (const [exerciseId, sets] of Object.entries(v.sets ?? {})) coach.workouts.push({ date: d, exerciseId, sets });
    }
  }
  const cards = Object.entries(saved).filter(([k]) => k !== 'shorts').map(([, v]) => v as unknown as StoredFavorite).sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
  return { coach, cards, shorts: (saved.shorts as string[] | undefined) ?? null };
}

/** The same day logged on two devices: keep what either of them has. There is one weight a day, and it follows the plan. */
function joinDay(mine: DayRecord, theirs: DayRecord, side: Side | null): DayRecord {
  const eaten = { ...theirs.eaten, ...mine.eaten } as Partial<Record<Slot, [number, number, number, number]>>;
  const water = Math.max(mine.water ?? 0, theirs.water ?? 0);
  const extras = [...(mine.extras ?? [])];
  for (const x of theirs.extras ?? []) {
    const i = extras.findIndex((y) => y.id === x.id && y.kcal === x.kcal && y.name === x.name);
    if (i < 0) extras.push(x); else if (x.n > extras[i].n) extras[i] = x;
  }
  const done = (sets?: { reps: number }[]) => (sets ?? []).filter((x) => x.reps > 0).length;
  const sets = { ...theirs.sets };
  for (const [id, v] of Object.entries(mine.sets ?? {})) if (done(v) >= done(sets[id])) sets[id] = v;
  const kg = side === 'theirs' ? theirs.kg ?? mine.kg : mine.kg ?? theirs.kg;
  return { ...(Object.keys(eaten).length && { eaten }), ...(water && { water }), ...(extras.length && { extras }), ...(Object.keys(sets).length && { sets }), ...(kg !== undefined && { kg }) };
}
const both = (mine: string[], theirs: string[]) => [...mine, ...theirs.filter((x) => !mine.includes(x))];

export interface Joined { parts: Parts; /** Two different plans meet for the first time: only the person can say which one stays. */ ask: boolean }

/**
 * `theirs` holds the parts of the account that changed since `shadow`, each of them
 * whole; a part that is missing from it did not change. A record changed on one side
 * only is taken from that side; a record changed on both is joined.
 */
export function join(mine: Parts, theirs: Parts, shadow: Shadow, choice?: Side): Joined {
  const out: Parts = {};
  let ask = false;
  const state = (part: string, key: string) => {
    const [m, t] = [mine[part]?.[key], theirs[part]?.[key]];
    const [pm, pt, was] = [m === undefined ? undefined : print(m), part in theirs ? (t === undefined ? undefined : print(t)) : shadow[part]?.[key], shadow[part]?.[key]];
    return { m, t, here: pm !== was, there: pt !== was, same: pm === pt, met: was !== undefined };
  };

  // The plan first: the shopping ticks and today's changes only make sense with the week they were made on.
  const main = state('plan', 'main');
  let side: Side | null = null;
  if (!main.same) {
    if (!main.there) side = 'mine';
    else if (!main.here) side = 'theirs';
    else if (main.m === undefined || main.t === undefined) side = main.m === undefined ? 'theirs' : 'mine';
    else {
      const [m, t] = [main.m, main.t] as unknown as [PlanRecord, PlanRecord];
      if (canonical({ ...m, edited: 0 }) === canonical({ ...t, edited: 0 })) side = m.edited >= t.edited ? 'mine' : 'theirs';
      else if (main.met) side = m.edited >= t.edited ? 'mine' : 'theirs';
      else if (choice) side = choice;
      else { side = 'mine'; ask = true; }
    }
  }

  for (const part of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
    for (const key of new Set([...Object.keys(mine[part] ?? {}), ...Object.keys(theirs[part] ?? {})])) {
      const s = part === 'plan' && key === 'main' ? main : state(part, key);
      let v: Json | undefined;
      if (s.same) v = s.m;
      else if (part === 'plan' && side) v = side === 'mine' ? s.m : s.t;
      else if (!s.here) v = s.t;
      else if (!s.there) v = s.m;
      else if (s.m === undefined || s.t === undefined) v = s.m ?? s.t;
      else if (part === 'plan') v = key === 'bought' ? both(s.m as string[], s.t as string[]) : s.m;
      else if (key === 'shorts') v = both(s.m as string[], s.t as string[]);
      else if (part === 'saved') v = s.m;
      else v = joinDay(s.m as DayRecord, s.t as DayRecord, side) as Json;
      if (v !== undefined) (out[part] ??= {})[key] = v;
    }
  }
  return { parts: out, ask };
}

/** What has to be written so that an account last seen as `shadow` holds `parts`. */
export function changes(parts: Parts, shadow: Shadow): Record<string, Patch> {
  const out: Record<string, Patch> = {};
  for (const part of new Set([...Object.keys(parts), ...Object.keys(shadow)])) {
    const now = parts[part] ?? {};
    const was = shadow[part] ?? {};
    const set = Object.fromEntries(Object.entries(now).filter(([k, v]) => was[k] !== print(v)));
    const del = Object.keys(was).filter((k) => !(k in now));
    if (Object.keys(set).length || del.length) out[part] = { set, del };
  }
  return out;
}

/** The shadow after those changes were accepted. */
export function settle(shadow: Shadow, patches: Record<string, Patch>): Shadow {
  const out = { ...shadow };
  for (const [part, { set, del }] of Object.entries(patches)) {
    const next = { ...out[part] };
    for (const k of del) delete next[k];
    for (const [k, v] of Object.entries(set)) next[k] = print(v);
    out[part] = next;
  }
  return out;
}

/** Whether this version of the site understands everything the account sent. */
export const readable = (parts: Parts) => Object.entries(parts).every(([part, records]) => isObj(records) && Object.entries(records).every(([k, v]) => isRecord(part, k, v)));
