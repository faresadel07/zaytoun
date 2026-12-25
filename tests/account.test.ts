import { expect, test } from 'vitest';
import { canonical, isRecord, isTame, type Part, type Pull, type Push } from '../shared/account';
import { fromParts, join, printAll, toParts, type DeviceData } from '../src/account/records';
import { syncOnce, type Server } from '../src/account/sync';
import { rng } from '../src/coach/types';
import { card, Phone, plan } from './helpers/devices';

/** The rules of the real server, without a database. tests-api checks the real one. */
class Cloud implements Server {
  rev = 0;
  parts = new Map<string, Part & { rev: number }>();
  uid = 'faris1';
  down = false;
  lose = false;
  before?: () => void;
  calls = { pull: 0, push: 0 };
  pull(since: number) {
    this.calls.pull++;
    if (this.down) return Promise.resolve({ status: 0, body: {} as Pull });
    const from = since > this.rev ? 0 : since;
    const parts = Object.fromEntries([...this.parts].filter(([, p]) => p.rev > from).map(([k, p]) => [k, { built: p.built, records: p.records }]));
    return Promise.resolve({ status: 200, body: structuredClone<Pull>({ uid: this.uid, name: 'Faris', email: 'a@b.c', rev: this.rev, parts, ...(since > this.rev && { reset: true }) }) });
  }
  push(b: Push) {
    this.calls.push++;
    this.before?.();
    if (this.down) return Promise.resolve({ status: 0, body: { rev: 0 } });
    if (b.uid !== this.uid || b.since !== this.rev) return Promise.resolve({ status: 409, body: { rev: 0 } });
    this.rev++;
    for (const [id, { set, del }] of Object.entries(structuredClone(b.parts))) {
      for (const [k, v] of Object.entries(set)) if (!isRecord(id, k, v)) throw new Error(`refused ${id}/${k}`);
      const records = { ...this.parts.get(id)?.records, ...set };
      for (const k of del) delete records[k];
      this.parts.set(id, { rev: this.rev, built: b.built, records });
    }
    if (this.lose) { this.lose = false; return Promise.resolve({ status: 0, body: { rev: 0 } }); }
    return Promise.resolve({ status: 200, body: { rev: this.rev } });
  }
}
const same = (a: DeviceData, b: DeviceData) => expect(canonical(toParts(a))).toBe(canonical(toParts(b)));
const meal: [number, number, number, number] = [500, 40, 50, 12];
const sync = async (p: Phone, c: Server, look = true) => (await syncOnce(p, c, { look })).kind;
const rich = () => {
  const c = plan(7, 1000);
  c.eaten = { '2026-11-30': { lunch: meal }, '2026-12-25': { breakfast: meal, dinner: meal }, '2026-12-26': {} };
  c.water = { '2026-12-25': 6, '2026-12-26': 0 };
  c.extras = { '2026-12-25': [{ id: 'mansaf', n: 1 }, { id: 'custom', n: 1, kcal: 300 }] };
  c.workouts = [{ date: '2026-12-25', exerciseId: c.training.sessions[0].items[0].id, sets: [{ kg: 60, reps: 10 }, { kg: 0, reps: 0 }] }];
  c.weights.push({ date: '2026-12-25', kg: 71.4 });
  c.bought = ['rice', 'eggs'];
  c.fix = { date: '2026-12-25', meals: c.week[0].meals, skipped: ['lunch'] };
  return c;
};

test('a device turns into records and back without losing anything', () => {
  const data: DeviceData = { coach: rich(), cards: [card('fr-af-mansaf', 9), card('mdb-1', 3)], shorts: ['x', 'y'] };
  const parts = toParts(data);
  expect(Object.keys(parts).sort()).toEqual(['2026-11', '2026-12', 'plan', 'saved']);
  const back = fromParts(parts);
  same(back, data);
  expect(back.cards!.map((c) => c.id)).toEqual(['fr-af-mansaf', 'mdb-1']);
  expect(back.shorts).toEqual(['x', 'y']);
  expect(back.coach!.eaten['2026-12-25']).toEqual({ breakfast: meal, dinner: meal });
  expect(back.coach!.weights).toHaveLength(2);
  expect(back.coach!.fix!.skipped).toEqual(['lunch']);
  for (const [id, records] of Object.entries(parts)) for (const [k, v] of Object.entries(records)) expect(isRecord(id, k, v), `${id}/${k}`).toBe(true);
});

test('every kind of plan is accepted', () => {
  for (const goal of ['lose', 'recomp', 'maintain', 'gain'] as const) for (const mealsPerDay of [3, 4, 5] as const) for (const trainDays of [0, 3, 6] as const) {
    const c = plan(trainDays * 10 + mealsPerDay, 5, { goal, mealsPerDay, trainDays, batch: trainDays === 3, without: ['soy'], limits: ['knee'] });
    expect(toParts({ coach: c, cards: null, shorts: null }).plan.main).toBeTruthy();
  }
}, 30_000);

test('order does not make a difference, content does', () => {
  expect(canonical({ a: 1, b: [{ d: 1, c: undefined }] })).toBe(canonical({ b: [{ d: 1 }], a: 1 }));
  expect(canonical({ a: 1 })).not.toBe(canonical({ a: '1' }));
});

test('refuses what the database cannot hold or a page should not open', () => {
  expect(isTame([[1]])).toBe(false);
  expect(isTame({ a: { b: Number.NaN } })).toBe(false);
  expect(isTame({ __name__: 1 })).toBe(false);
  expect(isTame(JSON.parse('{"__proto__":{"a":1}}'))).toBe(false);
  expect(isTame('\ud800')).toBe(false);
  expect(isRecord('saved', 'r:a', { ...card('a', 1), href: 'javascript:alert(1)' })).toBe(false);
  expect(isRecord('saved', 'r:a', { ...card('a', 1), href: '//evil.example' })).toBe(false);
  expect(isRecord('saved', 'r:a', { ...card('a', 1), href: '/sauces' })).toBe(true);
  expect(isRecord('saved', 'r:b', card('a', 1))).toBe(false);
  expect(isRecord('2026-12', '2026-11-02', { water: 1 })).toBe(false);
  expect(isRecord('2026-02', '2026-02-31', { water: 1 })).toBe(false);
  expect(isRecord('2026-12', '2026-12-02', { water: 1, other: 1 })).toBe(false);
});

test('first sign-in sends everything, a second device receives it', async () => {
  const cloud = new Cloud();
  const a = new Phone().start({ coach: rich(), cards: [card('m', 5)], shorts: ['s1'] });
  expect(await sync(a, cloud)).toBe('saved');
  const b = new Phone();
  expect(await sync(b, cloud)).toBe('saved');
  same(a.read(), b.read());
  expect(cloud.calls.push).toBe(1);
  await sync(b, cloud);
  expect(cloud.calls.push).toBe(1);
});

test('changes and removals travel both ways', async () => {
  const cloud = new Cloud();
  const a = new Phone().start({ coach: rich(), cards: [card('m', 5), card('n', 4)] });
  const b = new Phone();
  await sync(a, cloud); await sync(b, cloud);
  b.edit((c) => ({ eaten: { ...c.eaten, '2026-12-25': { dinner: meal } }, weights: c.weights.slice(0, 1), bought: [], fix: undefined }));
  b.drawer.set('cards', JSON.stringify([card('n', 4)]));
  await sync(b, cloud, false); await sync(a, cloud);
  expect(a.coach.eaten['2026-12-25']).toEqual({ dinner: meal });
  expect(a.coach.weights).toHaveLength(1);
  expect(a.coach.fix).toBeUndefined();
  expect(a.read().cards!.map((c) => c.id)).toEqual(['n']);
  same(a.read(), b.read());
});

test('two devices without a connection both keep their day', async () => {
  const cloud = new Cloud();
  const a = new Phone().start({ coach: rich() }); const b = new Phone();
  await sync(a, cloud); await sync(b, cloud);
  const [x, y] = a.coach.training.sessions[0].items.map((i) => i.id);
  a.edit((c) => ({ eaten: { ...c.eaten, '2026-12-26': { breakfast: meal } }, water: { ...c.water, '2026-12-26': 3 }, workouts: [...c.workouts, { date: '2026-12-26', exerciseId: x, sets: [{ kg: 50, reps: 8 }] }] }));
  b.edit((c) => ({ eaten: { ...c.eaten, '2026-12-26': { lunch: meal } }, water: { ...c.water, '2026-12-26': 5 }, workouts: [...c.workouts, { date: '2026-12-26', exerciseId: y, sets: [{ kg: 20, reps: 12 }] }], weights: [...c.weights, { date: '2026-12-26', kg: 71 }] }));
  await sync(a, cloud, false); await sync(b, cloud, false); await sync(a, cloud);
  same(a.read(), b.read());
  expect(Object.keys(a.coach.eaten['2026-12-26']).sort()).toEqual(['breakfast', 'lunch']);
  expect(a.coach.water['2026-12-26']).toBe(5);
  expect(a.coach.workouts.filter((w) => w.date === '2026-12-26')).toHaveLength(2);
  expect(a.coach.weights.at(-1)).toEqual({ date: '2026-12-26', kg: 71 });
});

test('of two changed plans the later one stays, whichever arrives first', async () => {
  for (const order of ['ab', 'ba']) {
    const cloud = new Cloud();
    const a = new Phone().start({ coach: rich() }); const b = new Phone();
    await sync(a, cloud); await sync(b, cloud);
    const [old, late] = [plan(100, 2000), plan(200, 3000)];
    a.edit(() => ({ week: old.week, seed: 100, edited: 2000 }));
    b.edit(() => ({ week: late.week, seed: 200, edited: 3000 }));
    for (const p of order === 'ab' ? [a, b, a] : [b, a, b]) await sync(p, cloud, false).then(() => sync(p, cloud));
    same(a.read(), b.read());
    expect(a.coach.seed, order).toBe(200);
  }
});

test('two different plans at the first sign-in: the person chooses, and both logs stay', async () => {
  for (const choice of ['mine', 'theirs'] as const) {
    const cloud = new Cloud();
    await sync(new Phone().start({ coach: rich() }), cloud);
    const b = new Phone().start({ coach: { ...plan(55, 9000), eaten: { '2026-12-20': { lunch: meal } }, weights: [{ date: '2026-12-25', kg: 90 }] } });
    const before = [...b.drawer];
    const o = await syncOnce(b, cloud, { look: true });
    expect(o.kind).toBe('choose');
    expect([...b.drawer]).toEqual(before);
    expect(cloud.calls.push).toBe(1);
    expect((await syncOnce(b, cloud, { look: true, choice })).kind).toBe('saved');
    expect(b.coach.seed).toBe(choice === 'mine' ? 55 : 7);
    expect(Object.keys(b.coach.eaten).sort()).toEqual(['2026-11-30', '2026-12-20', '2026-12-25']);
    expect(b.coach.weights.at(-1)!.kg).toBe(choice === 'mine' ? 90 : 71.4);
    const c = new Phone(); await sync(c, cloud); same(c.read(), b.read());
  }
});

test('a lost answer, a dead connection and a change in the middle of sending', async () => {
  const cloud = new Cloud();
  const a = new Phone().start({ coach: rich() });
  cloud.lose = true;
  expect(await sync(a, cloud)).toBe('waiting');
  expect(await sync(a, cloud)).toBe('saved');
  cloud.down = true;
  a.edit((c) => ({ water: { ...c.water, '2026-12-26': 1 } }));
  expect(await sync(a, cloud, false)).toBe('waiting');
  cloud.down = false;
  cloud.before = () => { cloud.before = undefined; a.edit((c) => ({ water: { ...c.water, '2026-12-26': 2 } })); };
  expect(await sync(a, cloud, false)).toBe('saved');
  const b = new Phone(); await sync(b, cloud);
  expect(b.coach.water['2026-12-26']).toBe(2);
  expect(a.coach.water['2026-12-26']).toBe(2);
});

test('a browser that cleared its storage gets everything back and deletes nothing', async () => {
  const cloud = new Cloud();
  const a = new Phone().start({ coach: rich(), cards: [card('m', 5)], shorts: ['s'] });
  await sync(a, cloud);
  const whole = a.read();
  a.drawer.delete('coach');
  await sync(a, cloud, false); same(a.read(), whole);
  a.drawer.delete('cards');
  await sync(a, cloud); same(a.read(), whole);
  a.drawer.clear();
  await sync(a, cloud); same(a.read(), whole);
  expect(cloud.calls.push).toBe(1);
  // An emptied list, unlike a missing one, was the person's wish.
  a.drawer.set('cards', '[]');
  await sync(a, cloud, false);
  const b = new Phone(); await sync(b, cloud);
  expect(b.read().cards ?? []).toEqual([]);
});

test('one account never receives the things of another', async () => {
  const [mine, hers] = [new Cloud(), new Cloud()]; hers.uid = 'sara22';
  const a = new Phone().start({ coach: rich(), cards: [card('m', 5)] });
  await sync(a, mine);
  await sync(new Phone().start({ cards: [card('z', 1)] }), hers);
  // Whether the page asks first or has something to send first, nothing of his goes up.
  a.edit((c) => ({ water: { ...c.water, '2026-12-26': 4 } }));
  expect(await sync(a, hers, false)).toBe('saved');
  expect(a.read().coach === null).toBe(true);
  expect(a.read().cards!.map((c) => c.id)).toEqual(['z']);
  expect(JSON.stringify([...hers.parts])).not.toContain('Dish m');
});

test('an older open page steps back instead of rebuilding a newer plan', async () => {
  const cloud = new Cloud();
  const a = new Phone().start({ coach: rich() }); a.built = 200;
  await sync(a, cloud);
  const b = new Phone(); b.built = 100; b.unknown = true;
  expect(await sync(b, cloud)).toBe('old');
  expect(b.read().coach).toBeNull();
  b.built = 200;
  expect(await sync(b, cloud)).toBe('saved');
});

test('a browser that cannot keep anything is told, and the account is untouched', async () => {
  const cloud = new Cloud();
  await sync(new Phone().start({ coach: rich() }), cloud);
  const b = new Phone(); b.full = true;
  expect(await sync(b, cloud)).toBe('blocked');
  expect(cloud.calls.push).toBe(1);
});

test('years of history go up in steps', async () => {
  const cloud = new Cloud();
  const c = rich();
  const ids = c.training.sessions[0].items.map((i) => i.id);
  for (let d = Date.parse('2024-01-01'); d < Date.parse('2026-12-20'); d += 86_400_000) {
    const day = new Date(d).toISOString().slice(0, 10);
    c.eaten[day] = { breakfast: meal, lunch: meal, dinner: meal, snack1: meal };
    c.water[day] = 8;
    c.workouts.push(...ids.map((exerciseId) => ({ date: day, exerciseId, sets: Array.from({ length: 4 }, () => ({ kg: 62.5, reps: 10 })) })));
  }
  const a = new Phone().start({ coach: c });
  expect(await sync(a, cloud)).toBe('saved');
  expect(cloud.calls.push).toBeGreaterThan(1);
  const b = new Phone(); await sync(b, cloud); same(a.read(), b.read());
  const biggest = Math.max(...[...cloud.parts.values()].map((p) => JSON.stringify(p).length));
  expect(biggest).toBeLessThan(60_000);
});

test('three devices, thousands of random steps, one result', async () => {
  for (let run = 0; run < 25; run++) {
    const random = rng(run + 1);
    const cloud = new Cloud();
    const phones = [new Phone().start({ coach: rich(), cards: [], shorts: [] }), new Phone(), new Phone()];
    for (const p of phones) await sync(p, cloud);
    const logged = new Set<string>();
    let clock = 10_000;
    for (let step = 0; step < 120; step++) {
      const p = phones[Math.floor(random() * 3)];
      const what = random();
      const n = Math.floor(random() * 28) + 1;
      const day = `2026-${random() < 0.5 ? '11' : '12'}-${String(n).padStart(2, '0')}`;
      clock++;
      if (what < 0.3) {
        // Only added, never removed, so none of these may ever go missing.
        const slot = (['breakfast', 'lunch', 'dinner', 'snack1'] as const)[Math.floor(random() * 4)];
        p.edit((c) => ({ eaten: { ...c.eaten, [day]: { ...c.eaten[day], [slot]: [clock, 1, 1, 1] } } }));
        logged.add(`${day}/${slot}`);
      } else if (what < 0.4) p.edit((c) => ({ weights: [...c.weights.filter((w) => w.date !== day), { date: day, kg: 60 + n }] }));
      else if (what < 0.5) p.edit(() => ({ seed: clock, edited: clock }));
      else if (what < 0.55) p.edit((c) => ({ bought: c.bought.includes('x') ? [] : ['x'] }));
      else if (what < 0.65) { const list = p.read().cards ?? []; const id = `c${n % 6}`; p.drawer.set('cards', JSON.stringify(list.some((x) => x.id === id) ? list.filter((x) => x.id !== id) : [card(id, clock), ...list])); }
      else { cloud.lose = random() < 0.1; cloud.down = random() < 0.1; await sync(p, cloud, random() < 0.5); cloud.down = false; }
    }
    cloud.lose = false;
    for (const p of [...phones, ...phones]) expect(await sync(p, cloud)).toBe('saved');
    same(phones[0].read(), phones[1].read());
    same(phones[1].read(), phones[2].read());
    const fresh = new Phone(); await sync(fresh, cloud); same(fresh.read(), phones[0].read());
    for (const x of logged) { const [d, slot] = x.split('/'); expect(fresh.coach.eaten[d]?.[slot as 'lunch'], `run ${run}: ${x}`).toBeTruthy(); }
    for (const p of phones) expect(p.readMeta()!.shadow).toEqual(phones[0].readMeta()!.shadow);
  }
}, 60_000);

test('joining with a part that did not change keeps it', () => {
  const mine = toParts({ coach: rich(), cards: [card('a', 1)], shorts: [] });
  const shadow = printAll(mine);
  expect(join(mine, {}, shadow)).toEqual({ parts: mine, ask: false });
});
