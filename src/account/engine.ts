/** Runs the sync in the browser: when to do it, and what the rest of the site is told. */
import { EXERCISE_BY_ID } from '../coach/exercises';
import { recipeById } from '../coach/meals';
import { COACH_KEY, parseState, reloadCoach, subscribeCoach, type CoachState } from '../coach/store';
import { FAVORITES_EVENT, FAVORITES_KEY, parseFavorites } from '../hooks/useFavorites';
import { reloadShorts, SHORTS_KEY, subscribe as subscribeShorts } from '../lib/shorts-memory';
import { isObj, type ErrorCode } from '../../shared/account';
import { changes, toParts, type PlanRecord, type Side } from './records';
import { getAccount, hasCookie, leaveAccount, META_KEY, setAccount, type PlanGlance } from './state';
import { syncOnce, type Device, type Meta, type Outcome, type Server } from './sync';

const parse = (raw: string | null): unknown => { try { return JSON.parse(raw ?? 'null'); } catch { return null; } };
const keep = (key: string, value: unknown) => {
  if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value));
};

const device: Device = {
  built: __BUILT__,
  readMeta() {
    const m = parse(localStorage.getItem(META_KEY));
    return isObj(m) && typeof m.uid === 'string' && Number.isSafeInteger(m.rev) && isObj(m.shadow) ? (m as unknown as Meta) : null;
  },
  writeMeta: (meta) => keep(META_KEY, meta),
  read() {
    const favorites = localStorage.getItem(FAVORITES_KEY);
    const shorts = parse(localStorage.getItem(SHORTS_KEY));
    return {
      coach: parseState(localStorage.getItem(COACH_KEY)),
      cards: favorites === null ? null : parseFavorites(favorites),
      shorts: isObj(shorts) && Array.isArray(shorts.saved) ? shorts.saved.filter((x) => typeof x === 'string') : null,
    };
  },
  write({ coach, cards, shorts }) {
    const memory = parse(localStorage.getItem(SHORTS_KEY));
    keep(COACH_KEY, coach);
    keep(FAVORITES_KEY, cards);
    keep(SHORTS_KEY, shorts && { ...(isObj(memory) ? memory : {}), saved: shorts });
    reloadCoach();
    reloadShorts();
    window.dispatchEvent(new CustomEvent(FAVORITES_EVENT));
  },
  knows: (plan: PlanRecord) => plan.week.every((d) => d.meals?.every((m) => recipeById(m.recipeId))) && Boolean(plan.training.sessions?.every((x) => x.items.every((i) => EXERCISE_BY_ID.has(i.id)))),
  repair: (coach: CoachState) => parseState(JSON.stringify(coach)),
};

async function ask<T>(path: string, init: RequestInit = {}): Promise<{ status: number; body: T & { error?: ErrorCode } }> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 20_000);
  try {
    const res = await fetch(`/api${path}`, { ...init, signal: stop.signal, cache: 'no-store' });
    return { status: res.status, body: (await res.json()) as T & { error?: ErrorCode } };
  } catch {
    // No connection, or an answer that is not ours, such as the login page of a hotel network.
    return { status: 0, body: {} as T & { error?: ErrorCode } };
  } finally {
    clearTimeout(timer);
  }
}
const server: Server = {
  pull: (since) => ask(`/sync?since=${since}`),
  push: (body) => {
    const text = JSON.stringify(body);
    // Lets the last tick before the page closes still arrive. Browsers allow this for small requests only.
    return ask('/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body: text, keepalive: text.length < 20_000 });
  },
};

/** One at a time over every open tab, because they share the same storage. */
let line: Promise<unknown> = Promise.resolve();
function alone<T>(work: () => Promise<T>): Promise<T> {
  const next = line.then(() => (navigator.locks ? (navigator.locks.request('zaytoun-account', work) as Promise<T>) : work()));
  line = next.catch(() => {});
  return next;
}

const glance = (p: PlanRecord): PlanGlance => ({ goal: p.profile.goal, bulk: p.profile.bulk, weightKg: p.profile.weightKg, trainDays: p.profile.trainDays, edited: p.edited });

function tell(o: Outcome) {
  if (o.kind === 'saved') setAccount({ signed: true, status: 'saved', name: o.meta.name, email: o.meta.email, savedAt: o.meta.savedAt, plans: undefined });
  else if (o.kind === 'choose') setAccount({ signed: true, status: 'choose', name: o.meta.name, email: o.meta.email, plans: { mine: glance(o.mine), theirs: glance(o.theirs) } });
  else if (o.kind === 'out') {
    // A deleted account leaves the device as it was before there was one. A device that was only
    // signed out remembers whose things these are, so nobody else's account ever receives them.
    if (o.reason === 'gone') device.writeMeta(null);
    leaveAccount();
  } else setAccount({ status: o.kind });
}

let choice: Side | undefined;
let timer = 0;
let retry = 0;
let applying = false;
/** The person changed something that is not in the account yet. */
let pending = false;

export async function sync(look = true): Promise<Outcome['kind']> {
  window.clearTimeout(timer);
  window.clearTimeout(retry);
  timer = 0;
  return alone(async () => {
    if (!hasCookie()) { leaveAccount(); return 'out'; }
    const { status, savedAt } = getAccount();
    // A look around once a minute is nobody's business; only real work is shown.
    if (status !== 'choose' && (pending || !savedAt)) setAccount({ signed: true, status: savedAt ? 'saving' : 'loading' });
    pending = false;
    let outcome: Outcome;
    applying = true;
    try { outcome = await syncOnce(quiet, server, { look, choice }); } catch (e) { console.error(e); outcome = { kind: 'waiting' }; }
    applying = false;
    if (outcome.kind === 'saved') choice = undefined;
    tell(outcome);
    if (outcome.kind === 'waiting') retry = window.setTimeout(() => void sync(), 30_000);
    return outcome.kind;
  });
}

/** The same device, but its own writes do not count as something the person did. */
let ours = false;
const quiet: Device = { ...device, write(data) { ours = true; try { device.write(data); } finally { ours = false; } } };

function touched() {
  if (ours || !getAccount().signed || getAccount().status === 'choose') return;
  window.clearTimeout(timer);
  pending = true;
  // Several ticks in a row travel together.
  timer = window.setTimeout(() => void sync(false), applying ? 2500 : 1200);
}

let started = false;
export function start() {
  // Signed in again without opening the page anew.
  if (started) { void sync(); return; }
  started = true;
  subscribeCoach(touched);
  subscribeShorts(touched);
  window.addEventListener(FAVORITES_EVENT, touched);
  window.addEventListener('online', () => void sync());
  // Another tab signed in, signed out or finished a round.
  window.addEventListener('storage', (e) => {
    if (e.key === SHORTS_KEY) reloadShorts();
    if (e.key === META_KEY && !hasCookie()) leaveAccount();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { if (hasCookie()) void sync(); else leaveAccount(); }
    else if (timer) void sync(false);
  });
  window.setInterval(() => { if (document.visibilityState === 'visible' && getAccount().signed && !timer) void sync(); }, 60_000);
  void sync();
}

export function choose(side: Side) {
  choice = side;
  setAccount({ status: 'saving' });
  return sync();
}

const wipe = () => { quiet.write({ coach: null, cards: null, shorts: null }); device.writeMeta(null); localStorage.removeItem('zaytoun:search:recent'); localStorage.removeItem('zaytoun:plates:v1'); };

/** Whether this device holds something the account does not. Without a record of an account, all of it. */
const unsaved = () => Object.keys(changes(toParts(device.read()), device.readMeta()?.shadow ?? {})).length > 0;

/** Leaves nothing of the person on this device. `anyway` also when something could not be saved first. */
export async function signOut(anyway = false): Promise<boolean> {
  const kind = await sync();
  // The sign-in had already ended by itself. They still asked for this device to be emptied.
  if (kind === 'out') return alone(async () => {
    if (hasCookie() || (unsaved() && !anyway)) return false;
    wipe();
    leaveAccount();
    return true;
  });
  if (kind !== 'saved' && !anyway) return false;
  return alone(async () => {
    const { status } = await ask('/auth/out', { method: 'POST' });
    if (status !== 200) return false;
    wipe();
    leaveAccount();
    return true;
  });
}

/** Deletes the account for good. This device goes on as it did before there was one. */
export const deleteAccount = () => alone(async () => {
  const { status, body } = await ask('/account', { method: 'DELETE' });
  if (status !== 200 && body.error !== 'gone') return false;
  device.writeMeta(null);
  leaveAccount();
  return true;
});
