import type { DocumentSnapshot, Firestore } from 'firebase-admin/firestore';
import { Timestamp } from 'firebase-admin/firestore';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { canonical, isObj, isPart, isRecord, MAX_BODY, MAX_PART, MAX_PARTS, type ErrorCode, type Part, type Patch, type Pull, type Records } from '../shared/account.js';
import type { Google, Person } from './google.js';

/** users/{uid}. Every request reads this one document, so it stays small. */
export interface UserDoc {
  name: string;
  email: string;
  at: Timestamp;
  /** Goes up by one with every change, whichever device made it. */
  rev: number;
  /** Signed-in devices and the day each one last signed in. */
  sessions: Record<string, string>;
  /** Writes in the current hour. */
  use: [hour: number, count: number];
}
/** users/{uid}/parts/{part}. `rev` is the change that last touched it. */
export interface PartDoc { rev: number; built: number; records: Records }
/** spent/{fingerprint of a token}: when it opened an account. Kept past sign-out and deletion, until the token is too old to work. */
export interface SpentDoc { at: Timestamp }
const SPENT_FOR = 15 * 60_000;

export interface Env {
  db: Firestore;
  google: Google;
  /** The one address that signs people in, without a slash at the end. */
  origin: string;
  /** Signs the cookies, so a forged one is refused before the database is asked. */
  secret: string;
  now?: () => Date;
}

class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  constructor(status: number, code: ErrorCode) {
    super(code);
    this.status = status;
    this.code = code;
  }
}
const fail = (status: number, code: ErrorCode): never => { throw new ApiError(status, code); };

const isUid = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9]{6,128}$/.test(v);
const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const token = (bytes: number) => randomBytes(bytes).toString('base64url');
/** Without control, invisible and direction-changing characters. */
const clean = (raw: string, max: number) => [...raw.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, max).join('');

const DEVICES = 10;
const YEAR = 400 * 86_400;
const WRITES_PER_HOUR = 600;

/** For pages open to strangers. Kept in memory, so it shields the database without costing it anything. */
const visits = new Map<string, number>();
let visitsAt = 0;
function visit(who: string, max: number, now: Date) {
  const slot = Math.floor(now.getTime() / 600_000);
  if (slot !== visitsAt) visits.clear();
  visitsAt = slot;
  const n = (visits.get(who) ?? 0) + 1;
  visits.set(who, n);
  if (n > max) fail(429, 'too_many');
}

const cookies = (req: Request) =>
  new Map((req.headers.get('cookie') ?? '').split(';').map((c) => [c.slice(0, c.indexOf('=')).trim(), c.slice(c.indexOf('=') + 1).trim()] as const));
/** The only pages a sign-in may come back to. */
const isScreen = (v: unknown): v is string => v === '/account' || v === '/plan' || v === '/favorites';

export async function handle(req: Request, env: Env): Promise<Response> {
  const now = env.now?.() ?? new Date();
  const { db } = env;
  const url = new URL(req.url);
  const path = `/${(url.searchParams.get('path') ?? url.pathname).replace(/^\/?(api\/)?/, '').replace(/\/$/, '')}`;
  const route = `${req.method} ${path}`;
  const userRef = (id: string) => db.collection('users').doc(id);
  const partsRef = (id: string) => userRef(id).collection('parts');

  const secure = env.origin.startsWith('https:');
  const SESSION = secure ? '__Host-zaytoun' : 'zaytoun';
  const FLOW = secure ? '__Host-zaytoun-in' : 'zaytoun-in';
  const cookie = (name: string, value: string, age: number, open = false) => `${name}=${value}; Path=/; SameSite=Lax; Max-Age=${age}${open ? '' : '; HttpOnly'}${secure ? '; Secure' : ''}`;
  const set: string[] = [];

  const reply = (body: string | null, status: number, headers: Record<string, string>) => {
    const h = new Headers({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
    for (const c of set) h.append('set-cookie', c);
    return new Response(body, { status, headers: h });
  };
  const json = (data: unknown, status = 200) => reply(JSON.stringify(data), status, { 'content-type': 'application/json; charset=utf-8' });
  const go = (to: string) => reply(null, 302, { location: to });
  // Vercel overwrites this header, so a client cannot forge it.
  const ip = () => (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();

  const sign = (id: string, device: string) => createHmac('sha256', env.secret).update(`${id}.${device}`).digest('base64url');
  /** Who the cookie names, if this server wrote it. */
  const session = (): { id: string; device: string } | null => {
    const [id = '', device = '', mac = ''] = (cookies(req).get(SESSION) ?? '').split('.');
    const [given, expected] = [Buffer.from(mac), Buffer.from(sign(id, device))];
    return isUid(id) && given.length === expected.length && timingSafeEqual(given, expected) ? { id, device } : null;
  };
  /** The second cookie holds nothing. It only lets the page know, without asking, that there is an account to load. */
  const giveSession = (id: string, device: string) => set.push(cookie(SESSION, `${id}.${device}.${sign(id, device)}`, YEAR), cookie('zaytoun-account', '1', YEAR, true));
  const endSession = () => set.push(cookie(SESSION, '', 0), cookie('zaytoun-account', '', 0, true));

  /** Google has confirmed who this is: open the account, or make it, and remember this device. */
  const letIn = async (person: Person) => {
    if (!isUid(person.id)) throw new Error('unexpected account id');
    const device = token(18);
    const spent = person.once ? db.collection('spent').doc(person.once) : null;
    const today = now.toISOString().slice(0, 10);
    const about = { name: clean(person.name, 60), email: clean(person.email, 254) };
    await db.runTransaction(async (tx) => {
      const [doc, used] = await Promise.all([tx.get(userRef(person.id)), spent && tx.get(spent)]);
      if (used?.exists) return fail(401, 'unauthorized');
      if (spent) tx.create(spent, { at: Timestamp.fromDate(now) } satisfies SpentDoc);
      if (!doc.exists) {
        tx.create(doc.ref, { ...about, at: Timestamp.fromDate(now), rev: 0, sessions: { [device]: today }, use: [0, 0] } satisfies UserDoc);
        return;
      }
      const kept = Object.entries((doc.data() as UserDoc).sessions).sort(([, x], [, y]) => y.localeCompare(x)).slice(0, DEVICES - 1);
      tx.update(doc.ref, { ...about, sessions: { ...Object.fromEntries(kept), [device]: today } });
    });
    giveSession(person.id, device);
    if (!spent) return;
    // Tidying up. If it fails, the next sign-in does it.
    try {
      const old = await db.collection('spent').where('at', '<', Timestamp.fromMillis(now.getTime() - SPENT_FOR)).limit(20).get();
      await Promise.all(old.docs.map((d) => d.ref.delete()));
    } catch (error) { console.error('tidying failed:', (error as Error).message); }
  };

  /** The person behind the cookie. A deleted account and a device that was signed out are different news. */
  const known = (doc: DocumentSnapshot, device: string): UserDoc => {
    const user = doc.data() as UserDoc | undefined;
    if (user?.sessions[device]) return user;
    endSession();
    return user ? fail(401, 'unauthorized') : fail(401, 'gone');
  };
  const who = () => session() ?? (endSession(), fail(401, 'unauthorized'));

  try {
    // Cookies travel by themselves, so a change must come from our own pages.
    const from = req.headers.get('origin');
    if (req.method !== 'GET' && (from !== null ? from !== env.origin : req.headers.get('sec-fetch-site') === 'cross-site')) return fail(403, 'bad_request');

    switch (route) {
      case 'GET /auth/google': {
        visit(`in:${ip()}`, 40, now);
        const to = url.searchParams.get('to');
        // The cookie set here must reach the callback, so it has to start on the address that signs in.
        if (req.headers.get('host') !== new URL(env.origin).host && !url.searchParams.has('moved'))
          return go(`${env.origin}/api/auth/google?${new URLSearchParams({ moved: '1', ...(to && { to }) })}`);
        const flow = { state: token(24), verifier: token(32), to: isScreen(to) ? to : '/account' };
        set.push(cookie(FLOW, Buffer.from(JSON.stringify(flow)).toString('base64url'), 600));
        return go(env.google.page({ state: flow.state, challenge: createHash('sha256').update(flow.verifier).digest('base64url'), back: `${env.origin}/api/auth/callback` }));
      }

      case 'GET /auth/callback': {
        visit(`in:${ip()}`, 40, now);
        let flow: Record<string, unknown> = {};
        try {
          const kept: unknown = JSON.parse(Buffer.from(cookies(req).get(FLOW) ?? '', 'base64url').toString());
          if (isObj(kept)) flow = kept;
        } catch { /* An old page opened again: answered below. */ }
        set.push(cookie(FLOW, '', 0));
        const back = isScreen(flow.to) ? flow.to : '/account';
        const code = url.searchParams.get('code');
        if (typeof flow.state !== 'string' || flow.state !== url.searchParams.get('state')) return go(session() ? `${back}?signin=ok` : `${back}?signin=failed`);
        if (!code || typeof flow.verifier !== 'string') return go(`${back}?signin=${url.searchParams.get('error') === 'access_denied' ? 'cancelled' : 'failed'}`);
        const person = await env.google.person(code, flow.verifier, `${env.origin}/api/auth/callback`);
        await letIn(person);
        return go(`${back}?signin=ok`);
      }

      // The small box from Google that already shows the person's email. The page passes on what it returns.
      case 'POST /auth/tap': {
        visit(`in:${ip()}`, 40, now);
        if (!req.headers.get('content-type')?.startsWith('application/json')) return fail(400, 'bad_request');
        const text = await req.text();
        let b: unknown;
        try { b = JSON.parse(text.slice(0, 8000)); } catch { return fail(400, 'bad_request'); }
        if (!isObj(b) || typeof b.credential !== 'string') return fail(400, 'bad_request');
        await letIn(await env.google.vouched(b.credential, `${env.origin}/api/auth/callback`));
        return json({ ok: true });
      }

      case 'POST /auth/out': {
        const s = session();
        if (s) await db.runTransaction(async (tx) => {
          const doc = await tx.get(userRef(s.id));
          if (!doc.exists) return;
          const sessions = Object.fromEntries(Object.entries((doc.data() as UserDoc).sessions).filter(([device]) => device !== s.device));
          tx.update(doc.ref, { sessions });
        });
        // Last: if the database did not answer, the cookie is still there to try again with.
        endSession();
        return json({ ok: true });
      }

      case 'GET /sync': {
        const s = who();
        visit(`sync:${s.id}`, 1200, now);
        const since = Number(url.searchParams.get('since') ?? 0);
        if (!isCount(since)) return fail(400, 'bad_request');
        const user = known(await userRef(s.id).get(), s.device);
        const pull = (u: UserDoc, parts: Pull['parts'], reset = false): Pull => ({ uid: s.id, name: u.name, email: u.email, rev: u.rev, parts, ...(reset && { reset: true }) });
        // Nothing new: this costs a single read.
        if (user.rev === since) return json(pull(user, {}));
        // One moment in time, so the revision and the parts always belong together.
        return json(await db.runTransaction(async (tx) => {
          const u = known(await tx.get(userRef(s.id)), s.device);
          const reset = since > u.rev;
          const { docs } = await tx.get(partsRef(s.id).where('rev', '>', reset ? 0 : since));
          return pull(u, Object.fromEntries(docs.map((d): [string, Part] => { const p = d.data() as PartDoc; return [d.id, { built: p.built, records: p.records }]; })), reset);
        }, { readOnly: true }));
      }

      case 'POST /sync': {
        const s = who();
        if (!req.headers.get('content-type')?.startsWith('application/json')) return fail(400, 'bad_request');
        const text = await req.text();
        if (text.length > MAX_BODY) return fail(413, 'too_large');
        let b: unknown;
        try { b = JSON.parse(text); } catch { return fail(400, 'bad_request'); }
        if (!isObj(b) || !isCount(b.since) || !isCount(b.built) || !isObj(b.parts) || typeof b.uid !== 'string') return fail(400, 'bad_request');
        const { since, built } = b as { since: number; built: number };
        if (b.uid !== s.id) return fail(409, 'conflict');
        const patches = Object.entries(b.parts).map(([id, p]): [string, Patch] => {
          const ok = isPart(id) && isObj(p) && isObj(p.set) && Array.isArray(p.del) && p.del.length <= 5000 && p.del.every((k) => typeof k === 'string')
            && Object.entries(p.set).every(([k, v]) => isRecord(id, k, v));
          return ok ? [id, p as unknown as Patch] : fail(400, 'bad_request');
        });
        if (!patches.length || patches.length > MAX_PARTS) return fail(400, 'bad_request');

        const rev = await db.runTransaction(async (tx) => {
          const [me, ...docs] = await tx.getAll(userRef(s.id), ...patches.map(([id]) => partsRef(s.id).doc(id)));
          const user = known(me, s.device);
          // Another device was first. This one reads what changed, joins the two and asks again.
          if (user.rev !== since) return fail(409, 'conflict');
          const hour = Math.floor(now.getTime() / 3_600_000);
          const count = user.use[0] === hour ? user.use[1] + 1 : 1;
          if (count > WRITES_PER_HOUR) return fail(429, 'too_many');
          patches.forEach(([, patch], i) => {
            const old = docs[i].data() as PartDoc | undefined;
            // A Map, so that no name in it can reach the object behind it.
            const records = new Map(Object.entries(old?.records ?? {}));
            for (const k of patch.del) records.delete(k);
            for (const [k, v] of Object.entries(patch.set)) records.set(k, v);
            const next = Object.fromEntries(records);
            if (canonical(next).length > MAX_PART) return fail(413, 'too_large');
            tx.set(docs[i].ref, { rev: since + 1, built: Math.max(built, old?.built ?? 0), records: next } satisfies PartDoc);
          });
          tx.update(me.ref, { rev: since + 1, use: [hour, count] });
          return since + 1;
        });
        return json({ rev });
      }

      case 'DELETE /account': {
        const s = who();
        known(await userRef(s.id).get(), s.device);
        // Google's side first: if the rest fails, this cookie still works and the person can press again.
        await env.google.forget(s.id);
        await db.runTransaction(async (tx) => {
          const [doc, parts] = await Promise.all([tx.get(userRef(s.id)), tx.get(partsRef(s.id).select())]);
          for (const p of parts.docs) tx.delete(p.ref);
          tx.delete(doc.ref);
        });
        endSession();
        return json({ ok: true });
      }

      default:
        return fail(404, 'not_found');
    }
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(`${route} failed:`, (error as Error).message);
    // Signing in is a page, not a request from the app, so trouble there must end on a page.
    if (route.startsWith('GET /auth/')) return go('/account?signin=failed');
    if (error instanceof ApiError) return json({ error: error.code }, error.status);
    return json({ error: 'unavailable' satisfies ErrorCode }, 503);
  }
}
