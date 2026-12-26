import { beforeEach, expect, test, vi } from 'vitest';
import { canonical, MAX_PART, type Push } from '../shared/account';
import { localFirestore, pretend } from '../server/dev';
import { createGoogle } from '../server/google';
import { handle, type Env, type PartDoc, type UserDoc } from '../server/handler';
import { toParts } from '../src/account/records';
import { syncOnce, type Server } from '../src/account/sync';
import { card, Phone, plan } from '../tests/helpers/devices';

const HOST = process.env.FIRESTORE_EMULATOR_HOST;
if (!HOST) throw new Error('These tests need the Firestore emulator: npm run test:account');
const db = localFirestore();
const ORIGIN = 'https://zaytoun.test';
let now: Date;
let who = '';
let day = 0;
vi.setConfig({ testTimeout: 40_000 });

const env = (more: Partial<Env> = {}): Env => ({ db, google: pretend(() => who), origin: ORIGIN, secret: 'test', now: () => now, ...more });
const raw = (method: string, path: string, headers: Record<string, string> = {}, body?: string, more?: Partial<Env>) =>
  handle(new Request(`${ORIGIN}/api${path}`, { method, headers: { host: 'zaytoun.test', 'x-forwarded-for': '1.1.1.1', ...headers }, body }), env(more));
const call = async (method: string, path: string, cookie = '', body?: unknown, headers: Record<string, string> = {}) => {
  const res = await raw(method, path, { ...(cookie && { cookie }), ...(body !== undefined && { 'content-type': 'application/json' }), ...headers }, body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body));
  return { status: res.status, body: (await res.json()) as never, res };
};
const jar = (res: Response) => res.headers.getSetCookie().map((c) => c.split(';')[0]).filter((c) => !c.endsWith('=')).join('; ');
const signIn = async (name: string, to = '', more?: Partial<Env>) => {
  who = name;
  const start = await raw('GET', `/auth/google${to && `?to=${encodeURIComponent(to)}`}`, {}, undefined, more);
  const back = new URL(start.headers.get('location')!);
  const end = await raw('GET', back.pathname.replace('/api', '') + back.search, { cookie: jar(start) }, undefined, more);
  return { start, back, end, token: jar(end), to: end.headers.get('location') };
};
const uid = (name: string) => `dev${Buffer.from(name).toString('hex')}`;
const cloud = (token: string): Server => ({
  pull: (since) => call('GET', `/sync?since=${since}`, token),
  push: (b) => call('POST', '/sync', token, b, { origin: ORIGIN }),
});
const sync = async (p: Phone, token: string, look = true) => (await syncOnce(p, cloud(token), { look })).kind;
const push = (token: string, name: string, since: number, parts: Push['parts']) => call('POST', '/sync', token, { uid: uid(name), since, built: 1, parts });
const water = (n: number) => ({ '2026-12': { set: { '2026-12-26': { water: n } }, del: [] } });

beforeEach(async () => {
  await fetch(`http://${HOST}/emulator/v1/projects/demo-zaytoun/databases/(default)/documents`, { method: 'DELETE' });
  now = new Date(Date.parse('2026-12-26T10:00:00Z') + 86_400_000 * 7 * day++);
});

test('the way in: cookies, return page, second visit', async () => {
  const a = await signIn('Faris', '/plan');
  expect(a.to).toBe('/plan?signin=ok');
  const all = a.end.headers.getSetCookie();
  expect(all.find((c) => c.startsWith('__Host-zaytoun='))).toMatch(/Path=\/; SameSite=Lax; Max-Age=\d+; HttpOnly; Secure$/);
  expect(all.find((c) => c.startsWith('zaytoun-account=1'))).not.toContain('HttpOnly');
  expect(a.back.searchParams.get('state')!.length).toBeGreaterThan(20);
  for (const bad of ['https://evil.example', '//evil.example', '/other', '/plan/../x']) expect((await signIn('Faris', bad)).to).toBe('/account?signin=ok');
  const users = await db.collection('users').get();
  expect(users.size).toBe(1);
  expect(Object.keys((users.docs[0].data() as UserDoc).sessions)).toHaveLength(5);
});

test('the way in refuses a forged return, a second use and a refusal', async () => {
  who = 'Faris';
  const start = await raw('GET', '/auth/google');
  const back = new URL(start.headers.get('location')!);
  const path = (q: string) => `/auth/callback?${q}`;
  expect((await raw('GET', path(`state=${back.searchParams.get('state')}&code=x`))).headers.get('location')).toBe('/account?signin=failed');
  expect((await raw('GET', path('state=wrong&code=x'), { cookie: jar(start) })).headers.get('location')).toBe('/account?signin=failed');
  expect((await raw('GET', path(`state=${back.searchParams.get('state')}&error=access_denied`), { cookie: jar(start) })).headers.get('location')).toBe('/account?signin=cancelled');
  for (const junk of ['bnVsbA', 'W10', '%%%', 'eyJzdGF0ZSI6e319']) expect((await raw('GET', path('state=&code=x'), { cookie: `__Host-zaytoun-in=${junk}` })).headers.get('location')).toBe('/account?signin=failed');
  const broken = await signIn('Faris', '/plan', { google: { ...pretend(() => 'x'), person: () => Promise.reject(new Error('Google is down')) } });
  expect(broken.to).toBe('/account?signin=failed');
  expect((await db.collection('users').get()).size).toBe(0);
  const moved = await raw('GET', '/auth/google?to=/plan', { host: 'zaytoun.example' });
  expect(moved.headers.get('location')).toBe(`${ORIGIN}/api/auth/google?moved=1&to=%2Fplan`);
});

test('the request to Google carries PKCE, and its answer is traded once', async () => {
  const asked: { url: string; body: string }[] = [];
  vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
    asked.push({ url, body: String(init.body) });
    return Promise.resolve(Response.json(url.includes('oauth2') ? { id_token: 'token' } : { localId: 'abcDEF123', displayName: 'Faris\u202e  H', email: 'f@example.com' }));
  });
  const google = createGoogle({ clientId: 'id', clientSecret: 'hidden', apiKey: 'key' }, () => Promise.reject(new Error('unused')));
  const page = new URL(google.page({ state: 's', challenge: 'c', back: 'https://b/cb' }));
  expect(Object.fromEntries(page.searchParams)).toMatchObject({ client_id: 'id', code_challenge: 'c', code_challenge_method: 'S256', response_type: 'code', scope: 'openid email profile' });
  expect(page.href).not.toContain('hidden');
  expect(await google.person('code', 'verifier', 'https://b/cb')).toEqual({ id: 'abcDEF123', name: 'Faris\u202e  H', email: 'f@example.com' });
  expect(asked[0].body).toContain('code_verifier=verifier');
  vi.unstubAllGlobals();
});

test('the suggestion from Google: same account, same cookies, nothing forged', async () => {
  const tap = (body: unknown, headers: Record<string, string> = { origin: ORIGIN }) => call('POST', '/auth/tap', '', body, headers);
  const a = await tap({ credential: 'ok.Faris' });
  expect(a.status).toBe(200);
  expect(a.res.headers.getSetCookie().find((c) => c.startsWith('__Host-zaytoun='))).toMatch(/HttpOnly; Secure$/);
  await signIn('Faris');
  const users = await db.collection('users').get();
  expect(users.docs.map((d) => [d.id, Object.keys((d.data() as UserDoc).sessions).length])).toEqual([[uid('Faris'), 2]]);
  expect(await sync(new Phone(), jar(a.res))).toBe('saved');
  expect((await tap({ credential: 'ok.Faris' }, { origin: 'https://evil.example' })).status).toBe(403);
  expect((await tap({ credential: 'ok.Faris' }, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
  for (const bad of ['', '[]', 'null', { credential: 5 }, {}]) expect((await tap(bad)).status).toBe(400);
  expect([(await tap({ credential: 'ok.Faris' })).status, (await tap({ credential: 'ok.Faris#2' })).status]).toEqual([401, 200]);
  // Not after signing out, and not after deleting the account either.
  expect((await call('POST', '/auth/out', jar(a.res), undefined, { origin: ORIGIN })).status).toBe(200);
  expect((await tap({ credential: 'ok.Faris' })).status).toBe(401);
  expect((await call('GET', '/sync', jar(a.res))).status).toBe(401);
  const b = await tap({ credential: 'ok.Faris#3' });
  expect((await call('DELETE', '/account', jar(b.res), undefined, { origin: ORIGIN })).status).toBe(200);
  expect((await tap({ credential: 'ok.Faris#3' })).status).toBe(401);
  // The same token twice at one moment lets one in.
  expect((await Promise.all([1, 2, 3].map(() => tap({ credential: 'ok.Faris#4' })))).map((x) => x.status).sort()).toEqual([200, 401, 401]);
  now = new Date(now.getTime() + 20 * 60_000);
  await tap({ credential: 'ok.Faris#5' });
  expect((await db.collection('spent').get()).size).toBe(1);
  const forged = await tap({ credential: 'nope' });
  expect([forged.status, forged.res.headers.getSetCookie()]).toEqual([503, []]);
});

test('a token made for another site never reaches Firebase', async () => {
  const google = createGoogle({ clientId: 'ours', clientSecret: 'hidden', apiKey: 'key' }, () => Promise.reject(new Error('unused')));
  const asked: string[] = [];
  vi.stubGlobal('fetch', (url: string) => { asked.push(url); return Promise.resolve(Response.json({ localId: 'person1', displayName: 'Mona', email: 'm@example.com' })); });
  try {
    const made = (aud: unknown, age = 0) => `h.${Buffer.from(JSON.stringify({ aud, iat: Math.floor(Date.now() / 1000) - age })).toString('base64url')}.s`;
    for (const bad of ['', 'x', 'a.b.c', made('theirs'), made(['ours']), `h.${Buffer.from('null').toString('base64url')}.s`]) await expect(google.vouched(bad, 'back')).rejects.toThrow('another site');
    await expect(google.vouched(made('ours', 900), 'back')).rejects.toThrow('old');
    expect(asked).toEqual([]);
    expect(await google.vouched(made('ours'), 'back')).toEqual({ once: expect.stringMatching(/^[\w-]{24}$/) as string, id: 'person1', name: 'Mona', email: 'm@example.com' });
    expect(asked).toHaveLength(1);
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ error: { message: 'INVALID_IDP_RESPONSE : bad token h.private.s' } }, { status: 400 })));
    await expect(google.vouched(made('ours'), 'back')).rejects.toThrow(/said 400 INVALID_IDP_RESPONSE$/);
  } finally { vi.unstubAllGlobals(); }
});

test('nothing without a cookie, with a forged one, or from another site', async () => {
  const { token } = await signIn('Faris');
  const [id, device, mac] = /__Host-zaytoun=([^;]+)/.exec(token)![1].split('.');
  for (const c of ['', '__Host-zaytoun=x', `__Host-zaytoun=${uid('Sara')}.${device}.${mac}`, `__Host-zaytoun=${id}.other.${mac}`, `__Host-zaytoun=${id}.${device}.`]) {
    const { status, res } = await call('GET', '/sync?since=0', c);
    expect(status).toBe(401);
    expect(res.headers.getSetCookie().some((x) => x.startsWith('zaytoun-account=;'))).toBe(true);
  }
  for (const [m, p] of [['POST', '/sync'], ['DELETE', '/account'], ['POST', '/auth/out']]) {
    expect((await call(m, p, token, {}, { origin: 'https://evil.example' })).status).toBe(403);
    expect((await call(m, p, token, {}, { origin: 'null' })).status).toBe(403);
    expect((await call(m, p, token, {}, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
  }
  expect((await call('GET', '/nothing', token)).status).toBe(404);
  expect((await call('GET', '/sync?since=0', token)).status).toBe(200);
});

test('a real plan goes to the database and comes back the same', async () => {
  const { token } = await signIn('Faris');
  const c = plan(3, 50, { batch: true, trainDays: 6, mealsPerDay: 5, without: ['soy'] });
  c.eaten = { '2026-12-26': { lunch: [612, 41, 60, 19] } }; c.water = { '2026-12-26': 7 }; c.extras = { '2026-12-26': [{ id: 'custom', n: 1, kcal: 200 }] };
  c.workouts = [{ date: '2026-12-26', exerciseId: c.training.sessions[0].items[0].id, sets: [{ kg: 42.5, reps: 9 }] }];
  c.fix = { date: '2026-12-26', meals: c.week[1].meals, skipped: ['snack1'] };
  const a = new Phone().start({ coach: c, cards: [card('fr-af-mansaf', 1766700000000), card('mdb-52772', 4)], shorts: ['abc'] });
  expect(await sync(a, token)).toBe('saved');
  const second = await signIn('Faris');
  const b = new Phone();
  expect(await sync(b, second.token)).toBe('saved');
  expect(canonical(toParts(b.read()))).toBe(canonical(toParts(a.read())));
  expect(b.readMeta()!.shadow).toEqual(a.readMeta()!.shadow);
  b.edit((x) => ({ water: { '2026-12-26': 9 } , eaten: { ...x.eaten, '2027-01-01': { dinner: [1, 2, 3, 4] } } }));
  expect(await sync(b, second.token, false)).toBe('saved');
  expect(await sync(a, token)).toBe('saved');
  expect(a.coach.water['2026-12-26']).toBe(9);
  const parts = await db.collection('users').doc(uid('Faris')).collection('parts').get();
  expect(parts.docs.map((d) => [d.id, (d.data() as PartDoc).rev]).sort()).toEqual([['2026-12', 2], ['2027-01', 2], ['plan', 1], ['saved', 1]]);
});

test('ten devices writing at the same moment lose nothing', async () => {
  const { token } = await signIn('Faris');
  await sync(new Phone().start({ coach: plan(3, 50) }), token);
  const phones = await Promise.all(Array.from({ length: 10 }, async () => { const p = new Phone(); await sync(p, token); return p; }));
  phones.forEach((p, i) => p.edit((c) => ({ eaten: { ...c.eaten, [`2026-12-${10 + i}`]: { lunch: [i + 1, 0, 0, 0] } } })));
  await Promise.all(phones.map(async (p) => { for (let i = 0; i < 6 && (await sync(p, token, false)) !== 'saved'; i++); }));
  const last = new Phone();
  expect(await sync(last, token)).toBe('saved');
  expect(Object.keys(last.coach.eaten)).toHaveLength(10);
});

test('a write based on an old count changes nothing', async () => {
  const { token } = await signIn('Faris');
  expect((await push(token, 'Faris', 0, water(1))).body).toEqual({ rev: 1 });
  expect((await push(token, 'Faris', 0, water(2))).status).toBe(409);
  expect((await push(token, 'Faris', 5, water(2))).status).toBe(409);
  expect((await push(token, 'Sara', 1, water(2))).status).toBe(409);
  expect((await call('GET', '/sync?since=0', token)).body).toMatchObject({ rev: 1, parts: { '2026-12': { records: { '2026-12-26': { water: 1 } } } } });
  expect((await call('GET', '/sync?since=1', token)).body).toMatchObject({ rev: 1, parts: {} });
  expect((await call('GET', '/sync?since=9', token)).body).toMatchObject({ rev: 1, reset: true, parts: { '2026-12': {} } });
  expect((await push(token, 'Faris', 1, { '2026-12': { set: {}, del: ['2026-12-26', '__proto__', 'constructor'] } })).body).toEqual({ rev: 2 });
});

test('refuses anything that is not what the site writes', async () => {
  const { token } = await signIn('Faris');
  const base = { uid: uid('Faris'), since: 0, built: 1 };
  const bad: unknown[] = [
    '{', '[]', 'null', {}, { ...base, parts: {} }, { ...base, parts: [] }, { ...base, since: -1, parts: water(1) }, { ...base, since: '0', parts: water(1) }, { ...base, built: 1.5, parts: water(1) },
    { ...base, parts: { other: { set: { a: 1 }, del: [] } } }, { ...base, parts: { '../x': { set: {}, del: [] } } }, { ...base, parts: { '2026-13': { set: {}, del: [] } } },
    { ...base, parts: { '2026-12': { set: { '2026-12-26': { water: -1 } }, del: [] } } }, { ...base, parts: { '2026-12': { set: {}, del: [1] } } }, { ...base, parts: { '2026-12': { set: {} } } },
    { ...base, parts: { plan: { set: { main: { profile: {} } }, del: [] } } }, { ...base, parts: { plan: { set: { bought: [['x']] }, del: [] } } },
    `{"uid":"${uid('Faris')}","since":0,"built":1,"parts":{"plan":{"set":{"__proto__":{"a":1}},"del":[]}}}`,
    { ...base, parts: Object.fromEntries(Array.from({ length: 41 }, (_, i) => [`20${10 + i}-01`, { set: {}, del: [] }])) },
  ];
  for (const b of bad) expect((await call('POST', '/sync', token, b)).status, JSON.stringify(b).slice(0, 90)).toBe(400);
  expect((await call('POST', '/sync', token, { ...base, parts: water(1) }, { 'content-type': 'text/plain' })).status).toBe(400);
  for (const q of ['x', '-1', '1.5', '1e400']) expect((await call('GET', `/sync?since=${q}`, token)).status).toBe(400);
  expect((await db.collection('users').doc(uid('Faris')).collection('parts').get()).size).toBe(0);
});

test('one document can never outgrow the database', async () => {
  const { token } = await signIn('Faris');
  const long = (from: number, n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`r:${from + i}`, { ...card(String(from + i), 1), title: 'زيتون '.repeat(150) }]));
  expect((await push(token, 'Faris', 0, { saved: { set: long(0, 200), del: [] } })).status).toBe(200);
  expect((await push(token, 'Faris', 1, { saved: { set: long(200, 190), del: [] } })).status).toBe(200);
  expect((await push(token, 'Faris', 2, { saved: { set: long(400, 60), del: [] } })).status).toBe(413);
  const kept = ((await db.doc(`users/${uid('Faris')}/parts/saved`).get()).data() as PartDoc).records;
  expect(Object.keys(kept)).toHaveLength(390);
  expect(canonical(kept).length).toBeLessThan(MAX_PART);
  expect((await call('POST', '/sync', token, `"${'x'.repeat(2_000_001)}"`)).status).toBe(413);
});

test('two people never see one another', async () => {
  const [a, b] = [await signIn('Faris'), await signIn('Sara')];
  await push(a.token, 'Faris', 0, water(5));
  expect((await call('GET', '/sync?since=0', b.token)).body).toMatchObject({ uid: uid('Sara'), rev: 0, parts: {} });
});

test('signing out ends this device only', async () => {
  const [a, b] = [await signIn('Faris'), await signIn('Faris')];
  const out = await call('POST', '/auth/out', a.token, {}, { origin: ORIGIN });
  expect(out.res.headers.getSetCookie().filter((c) => c.includes('Max-Age=0'))).toHaveLength(2);
  expect((await call('GET', '/sync?since=0', a.token)).body).toEqual({ error: 'unauthorized' });
  expect((await call('GET', '/sync?since=0', b.token)).status).toBe(200);
  expect((await call('POST', '/auth/out', '')).status).toBe(200);
});

test('a sign-out the database did not hear can be tried again', async () => {
  const { token } = await signIn('Faris');
  const down = Object.assign(Object.create(db) as Firestore, { runTransaction: async () => { throw new Error('down'); } });
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  const res = await handle(new Request(`${ORIGIN}/api/auth/out`, { method: 'POST', headers: { cookie: token, origin: ORIGIN } }), { ...env(), db: down });
  quiet.mockRestore();
  expect(res.status).toBeGreaterThanOrEqual(500);
  expect(res.headers.getSetCookie()).toEqual([]);
  expect((await call('POST', '/auth/out', token)).status).toBe(200);
  expect((await call('GET', '/sync?since=0', token)).status).toBe(401);
});

test('the eleventh device signs out the oldest', async () => {
  const first = await signIn('Faris');
  for (let i = 0; i < 10; i++) { now = new Date(now.getTime() + 86_400_000); await signIn('Faris'); }
  expect((await call('GET', '/sync?since=0', first.token)).status).toBe(401);
  expect(Object.keys(((await db.doc(`users/${uid('Faris')}`).get()).data() as UserDoc).sessions)).toHaveLength(10);
});

test('deleting an account leaves nothing, and the other device hears about it', async () => {
  const [a, b, other] = [await signIn('Faris'), await signIn('Faris'), await signIn('Sara')];
  const p = new Phone().start({ coach: plan(3, 50), cards: [card('m', 1)] });
  await sync(p, a.token);
  await push(other.token, 'Sara', 0, water(1));
  const gone: string[] = [];
  const broken = await raw('DELETE', '/account', { cookie: a.token }, undefined, { google: { ...pretend(() => ''), forget: () => Promise.reject(new Error('down')) } });
  expect(broken.status).toBe(503);
  expect((await call('GET', '/sync?since=0', a.token)).status).toBe(200);
  const done = await raw('DELETE', '/account', { cookie: a.token }, undefined, { google: { ...pretend(() => ''), forget: (id) => { gone.push(id); return Promise.resolve(); } } });
  expect(done.status).toBe(200);
  expect(gone).toEqual([uid('Faris')]);
  expect((await db.collection('users').listDocuments()).map((d) => d.id)).toEqual([uid('Sara')]);
  expect((await db.collectionGroup('parts').get()).size).toBe(1);
  expect((await call('GET', '/sync?since=0', b.token)).body).toEqual({ error: 'gone' });
  expect((await push(b.token, 'Faris', 0, water(1))).body).toEqual({ error: 'gone' });
  expect(await syncOnce(p, cloud(b.token), { look: true })).toEqual({ kind: 'out', reason: 'gone' });
  expect(p.coach).toBeTruthy();
});

test('too many writes in an hour wait for the next one', async () => {
  const { token } = await signIn('Faris');
  await db.doc(`users/${uid('Faris')}`).update({ use: [Math.floor(now.getTime() / 3_600_000), 600] });
  expect((await push(token, 'Faris', 0, water(1))).status).toBe(429);
  now = new Date(now.getTime() + 3_600_000);
  expect((await push(token, 'Faris', 0, water(1))).status).toBe(200);
  const tries = [];
  for (let i = 0; i < 42; i++) tries.push((await raw('GET', '/auth/google', { 'x-forwarded-for': '9.9.9.9' })).headers.get('location')!);
  expect(tries[39]).toContain('/api/auth/callback');
  expect(tries[41]).toBe('/account?signin=failed');
});

test('a database that fails answers calmly', async () => {
  const { token } = await signIn('Faris');
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  const res = await raw('GET', '/sync?since=0', { cookie: token }, undefined, { db: { collection: () => { throw new Error('quota'); } } as never });
  expect([res.status, await res.json()]).toEqual([503, { error: 'unavailable' }]);
  quiet.mockRestore();
});
