/**
 * Keeps a device and an account the same.
 *
 * The device always comes first: the site reads and writes there, with or without a
 * connection, and this copies the changes afterwards. The account counts its changes,
 * and a write names the count it is based on. If another device was first the write is
 * refused, so nothing is ever written over something unseen: the news is read, joined
 * with what is here (records.ts), and written again.
 */
import type { CoachState } from '../coach/store';
import { canonical, MAX_PARTS, type ErrorCode, type Patch, type Pull, type Push } from '../../shared/account';
import { changes, fromParts, join, ownerOf, printAll, readable, settle, toParts, type DeviceData, type Joined, type Parts, type PlanRecord, type Shadow, type Side } from './records';

export interface Meta { uid: string; name: string; email: string; rev: number; shadow: Shadow; savedAt: number }

export interface Device {
  readMeta(): Meta | null;
  writeMeta(meta: Meta | null): void;
  /** What the browser holds right now, not what this tab remembers. */
  read(): DeviceData;
  /** Writes all of it, or throws. */
  write(data: DeviceData): void;
  /** Whether every dish and exercise of a plan is one this version of the site has. */
  knows(plan: PlanRecord): boolean;
  /** The plan as the site would open it: dishes it no longer has are replaced. Null if it cannot be read. */
  repair(coach: CoachState): CoachState | null;
  built: number;
}
export interface Server {
  pull(since: number): Promise<{ status: number; body: Pull & { error?: ErrorCode } }>;
  push(body: Push): Promise<{ status: number; body: { rev: number; error?: ErrorCode } }>;
}

export type Outcome =
  | { kind: 'saved'; meta: Meta; changed: boolean }
  | { kind: 'choose'; meta: Meta; mine: PlanRecord; theirs: PlanRecord }
  | { kind: 'out'; reason: 'gone' | 'unauthorized' }
  | { kind: 'waiting' | 'old' | 'full' | 'blocked' };

/** One request carries at most this much, so a long history goes up in a few steps. */
const STEP = 400_000;
function portion(all: Record<string, Patch>): Record<string, Patch> {
  const out: Record<string, Patch> = {};
  let size = 0;
  for (const [id, patch] of Object.entries(all)) {
    const n = JSON.stringify(patch).length;
    if (Object.keys(out).length && (size + n > STEP || Object.keys(out).length >= MAX_PARTS)) break;
    out[id] = patch;
    size += n;
  }
  return out;
}

/**
 * Something the account knows this device had is missing altogether: the browser cleared it, or it
 * could not be kept. That is a loss, not a wish to delete, so it is forgotten here and read again.
 */
function missing(meta: Meta, data: DeviceData): Meta {
  let lost = false;
  const shadow: Shadow = {};
  for (const [part, keys] of Object.entries(meta.shadow)) {
    const kept = Object.entries(keys).filter(([k]) => data[ownerOf(part, k)] !== null);
    if (kept.length < Object.keys(keys).length) lost = true;
    shadow[part] = Object.fromEntries(kept);
  }
  return lost ? { ...meta, rev: 0, shadow } : meta;
}

/** `look`: ask for news even when there is nothing to send. */
export async function syncOnce(device: Device, server: Server, options: { look: boolean; choice?: Side }): Promise<Outcome> {
  const { choice } = options;
  let { look } = options;
  let changed = false;

  for (let turn = 0; turn < 25; turn++) {
    let meta = device.readMeta();
    if (meta) meta = missing(meta, device.read());
    // A device that never met this account, or lost part of what it had, reads before it writes.
    if (!meta || meta.rev === 0) look = true;

    if (look || !meta) {
      const { status, body } = await server.pull(meta?.rev ?? 0);
      if (status === 401) return { kind: 'out', reason: body.error === 'gone' ? 'gone' : 'unauthorized' };
      if (status !== 200) return { kind: 'waiting' };

      // From here to the write nothing waits, so nothing can change in between.
      let data = device.read();
      if (meta && meta.uid !== body.uid) {
        // This device belonged to someone else's account, where their things are kept.
        device.write({ coach: null, cards: null, shorts: null });
        device.writeMeta(null);
        changed = true;
        continue;
      }
      let base: Meta = meta ?? { uid: body.uid, name: '', email: '', rev: 0, shadow: {}, savedAt: 0 };
      const again = missing(base, data);
      if (again !== base && base.rev !== 0) continue;
      if (body.reset) base = { ...base, shadow: {} };

      const theirs: Parts = Object.fromEntries(Object.entries(body.parts).map(([id, p]) => [id, p.records]));
      // Read whole, the account has nothing in the parts it did not mention.
      if (base.rev === 0 || body.reset) for (const id of Object.keys(base.shadow)) theirs[id] ??= {};
      const plan = theirs.plan?.main as unknown as PlanRecord | undefined;
      const newer = Object.values(body.parts).some((p) => p.built > device.built);
      if (!readable(theirs) || (plan && newer && !device.knows(plan))) return { kind: 'old' };

      const mine = toParts(data);
      const joined: Joined = join(mine, theirs, base.shadow, choice);
      const next: Meta = {
        uid: body.uid, name: body.name, email: body.email, rev: body.rev, savedAt: base.savedAt,
        shadow: { ...base.shadow, ...printAll(theirs) },
      };
      if (joined.ask) return { kind: 'choose', meta: next, mine: mine.plan.main as unknown as PlanRecord, theirs: plan! };

      if (canonical(joined.parts) !== canonical(mine)) {
        const from = fromParts(joined.parts);
        const coach = from.coach && device.repair(from.coach);
        if (from.coach && !coach) return { kind: 'old' };
        data = {
          coach,
          // An empty list and no list differ only here: leave alone what was never made.
          cards: from.cards?.length || data.cards ? from.cards : null,
          shorts: from.shorts ?? data.shorts,
        };
        try { device.write(data); } catch { return { kind: 'blocked' }; }
        changed = true;
      }
      // Last, so that a page closed half way joins the same things again and gets the same result.
      try { device.writeMeta(next); } catch { return { kind: 'blocked' }; }
      meta = next;
      look = false;
    }

    const all = changes(toParts(device.read()), meta.shadow);
    if (!Object.keys(all).length) {
      const done = { ...meta, savedAt: Date.now() };
      try { device.writeMeta(done); } catch { return { kind: 'blocked' }; }
      return { kind: 'saved', meta: done, changed };
    }
    const parts = portion(all);
    const { status, body } = await server.push({ uid: meta.uid, since: meta.rev, built: device.built, parts });
    if (status === 409) { look = true; continue; }
    if (status === 401) return { kind: 'out', reason: body.error === 'gone' ? 'gone' : 'unauthorized' };
    if (status === 413) return { kind: 'full' };
    if (status !== 200) return { kind: 'waiting' };
    // What was sent, not what is here now: anything changed meanwhile goes up in the next turn.
    try { device.writeMeta({ ...meta, rev: body.rev, shadow: settle(meta.shadow, parts) }); } catch { return { kind: 'blocked' }; }
  }
  return { kind: 'waiting' };
}
