import { KIND_BY_ID, SHORTS, SHORT_BY_ID, type Short } from '../data/shorts';

export const SHORTS_KEY = 'zaytoun:shorts:v1';
const KEY = SHORTS_KEY;
const SOUND = 'zaytoun:shorts:audio-unlocked:v1';
const MAX_SEEN = 1200;

interface Memory {
  saved: string[];
  /** Oldest first. */
  seen: string[];
  /** How much each kind was enjoyed: watching and saving add, skipping takes away. */
  taste: Record<string, number>;
}

const texts = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && SHORT_BY_ID.has(v)) : []);

function read(): Memory {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Memory> | null;
    const taste = Object.entries(m?.taste ?? {}).filter(([k, v]) => KIND_BY_ID.has(k) && Number.isFinite(v));
    return { saved: texts(m?.saved), seen: texts(m?.seen), taste: Object.fromEntries(taste) };
  } catch {
    return { saved: [], seen: [], taste: {} };
  }
}

let memory = read();
const listeners = new Set<() => void>();
function write(next: Memory) {
  memory = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage is full or blocked: kept until the page closes */ }
  for (const f of listeners) f();
}

export const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
/** Reads the device again, after the account wrote to it. */
export function reloadShorts() { memory = read(); for (const f of listeners) f(); }
export const savedShorts = () => memory.saved;

const liked = (m: Memory, id: string, by: number) => {
  const kind = SHORT_BY_ID.get(id)?.kind ?? '';
  return { ...m.taste, [kind]: Math.max(-4, Math.min(12, (m.taste[kind] ?? 0) + by)) };
};
export function toggleSaved(id: string) {
  const has = memory.saved.includes(id);
  write({ ...memory, saved: has ? memory.saved.filter((x) => x !== id) : [id, ...memory.saved], taste: liked(memory, id, has ? -2 : 2) });
}
/** `part`: how much of the clip was watched, 1 or more once it played to the end. */
export function markSeen(id: string, part: number) {
  const by = part >= 0.7 ? 1 : part < 0.15 ? -0.5 : 0;
  write({ ...memory, seen: [...memory.seen.filter((x) => x !== id), id].slice(-MAX_SEEN), taste: liked(memory, id, by) });
}

export function soundWanted(): boolean {
  try { return localStorage.getItem(SOUND) !== '0'; } catch { return true; }
}
export function keepSound(on: boolean) {
  try { localStorage.setItem(SOUND, on ? '1' : '0'); } catch { /* same as above */ }
}

/**
 * A new order for each visit: what was not seen yet comes first, the kinds this
 * person watches to the end come more often, and two clips of one kind or one
 * channel do not follow each other.
 */
export function arrange(kind: string, random: () => number = Math.random, m: Memory = memory): Short[] {
  if (kind === 'saved') return m.saved.flatMap((id) => SHORT_BY_ID.get(id) ?? []);
  const seen = new Map(m.seen.map((id, i) => [id, i]));
  const pool = SHORTS.filter((s) => (kind ? s.kind === kind : s.kind !== 'tasting'));
  // Weighted draw: a kind with twice the weight tends to come up twice as early.
  const place = (s: Short) => {
    const old = seen.get(s.id);
    if (old !== undefined) return 1e6 + old;
    return -Math.log(1 - random()) / Math.exp((m.taste[s.kind] ?? 0) * 0.14);
  };
  const left = pool.map((s) => ({ s, at: place(s) })).sort((a, b) => a.at - b.at).map((x) => x.s);
  const out: Short[] = [];
  while (left.length) {
    const last = out[out.length - 1];
    const next = left.slice(0, 40).findIndex((s) => !last || (s.channel !== last.channel && (kind !== '' || s.kind !== last.kind)));
    out.push(...left.splice(Math.max(0, next), 1));
  }
  return out;
}
