import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lookUp } from '../server/foods';
import { isPlate, plate, readAnswer } from '../server/plate';
import { isRecord } from '../shared/account';
import { extraMacros, validExtra } from '../src/coach/outside';
import { range, total } from '../src/scan/photo';
import { dropPlate, keepPlate, PLATES_KEY, readPlates } from '../src/scan/plates';

const ORIGIN = 'https://www.zaytoun.online';
const JPEG = new Uint8Array(2000); JPEG.set([0xff, 0xd8]);
const food = ({ kcal = 130, protein = 2.7, carbs = 28, fat = 0.3, ...x }: Partial<Record<'kcal' | 'protein' | 'carbs' | 'fat', number>> & { name?: string; ar?: string; grams?: number } = {}) =>
  ({ name: 'white rice', ar: 'أرز أبيض', grams: 162, kcal_per_100g: kcal, protein_per_100g: protein, carbs_per_100g: carbs, fat_per_100g: fat, ...x });
const says = (content: string, status = 200) => vi.fn(() => Promise.resolve(new Response(status === 200 ? JSON.stringify({ choices: [{ message: { content } }] }) : content, { status })));
let n = 0;
const send = (o: { fetch?: unknown; body?: Uint8Array; origin?: string; type?: string; method?: string; who?: string; now?: number; token?: string; note?: string } = {}) => plate(
  new Request(`${ORIGIN}/api/plate`, { method: o.method ?? 'POST', headers: { origin: o.origin ?? ORIGIN, 'content-type': o.type ?? 'image/jpeg', 'x-forwarded-for': o.who ?? `10.0.0.${n++}`, ...(o.note !== undefined && { 'x-note': o.note }) }, body: o.method === 'GET' ? undefined : (o.body ?? JPEG) as BodyInit }),
  { account: 'acc', token: o.token ?? 'secret', origins: [ORIGIN], fetch: (o.fetch ?? says(JSON.stringify({ foods: [food()] }))) as typeof fetch, now: () => o.now ?? 0 },
);

let logged: string[] = [];
beforeEach(() => { logged = []; vi.spyOn(console, 'error').mockImplementation((...a) => { logged.push(a.join(' ')); }); });
afterEach(() => { vi.restoreAllMocks(); });

describe('the photo endpoint', () => {
  it('returns foods with values from the tables', async () => {
    const res = await send();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const { foods } = await res.json() as { foods: { grams: number; from: string; per100: number[] }[] };
    expect(foods[0]).toMatchObject({ en: 'white rice', ar: 'أرز أبيض', grams: 160, from: 'table' });
    expect(foods[0].per100[0]).toBeGreaterThan(110);
  });
  it('accepts an answer with no food', async () => expect(await (await send({ fetch: says('{"foods":[]}') })).json()).toEqual({ foods: [] }));
  it('refuses other sites, other methods and things that are not photos', async () => {
    const f = says('{}');
    expect((await send({ fetch: f, origin: 'https://evil.example' })).status).toBe(403);
    expect((await send({ fetch: f, method: 'GET' })).status).toBe(403);
    expect((await send({ fetch: f, type: 'text/plain' })).status).toBe(400);
    expect((await send({ fetch: f, body: new Uint8Array(2000) })).status).toBe(400);
    const big = new Uint8Array(900_001); big.set([0xff, 0xd8]);
    expect((await send({ fetch: f, body: big })).status).toBe(400);
    expect(f).not.toHaveBeenCalled();
  });
  it('says when the free photos of the day are used up', async () => {
    const res = await send({ fetch: says('{"errors":[{"code":4006,"message":"you have used up your daily free allocation"}]}', 429) });
    expect(await res.json()).toEqual({ error: 'full' });
  });
  it('fails quietly, and never writes the key down', async () => {
    for (const f of [says('no', 500), says('not json'), vi.fn(() => Promise.reject(new Error('Bearer secret')))]) expect(await (await send({ fetch: f })).json()).toEqual({ error: 'unavailable' });
    expect(await (await send({ token: '' })).json()).toEqual({ error: 'unavailable' });
    expect(logged.join()).not.toContain('secret');
  });
  const write = (text: unknown, f: unknown) => send({ fetch: f, type: 'application/json', body: new TextEncoder().encode(JSON.stringify({ text })) });
  const asked = (f: ReturnType<typeof says>) => (JSON.parse((f.mock.calls as unknown as [string, { body: string }][])[0][1].body) as { messages: { content: { type: string; text?: string }[] }[] }).messages[0].content;
  it('reads a written meal without a photo', async () => {
    const f = says(JSON.stringify({ foods: [food()] }));
    expect((await write('صحن رز\n وكاسة شاي', f)).status).toBe(200);
    expect(asked(f)).toHaveLength(1);
    expect(asked(f)[0].text).toContain('"صحن رز وكاسة شاي"');
  });
  it('sends the words about a photo with it', async () => {
    const f = says(JSON.stringify({ foods: [food()] }));
    expect((await send({ fetch: f, note: encodeURIComponent('مقلي بالزيت') })).status).toBe(200);
    expect(asked(f).map((c) => c.type)).toEqual(['image_url', 'text']);
    expect(asked(f)[1].text).toContain('"مقلي بالزيت"');
  });
  it('refuses words that are empty, too long or broken, without asking the model', async () => {
    const f = says('{}');
    for (const t of ['', ' ', 'a'.repeat(241), 5, null]) expect(await (await write(t, f)).json()).toEqual({ error: 'bad_words' });
    for (const note of ['%E0%A4%A', 'a'.repeat(241)]) expect(await (await send({ fetch: f, note })).json()).toEqual({ error: 'bad_words' });
    expect(await (await send({ fetch: f, type: 'application/json', body: new TextEncoder().encode('{') })).json()).toEqual({ error: 'bad_words' });
    expect(f).not.toHaveBeenCalled();
  });
  it('gives one visitor 15 requests in ten minutes', async () => {
    for (let i = 0; i < 15; i++) expect((await send({ who: 'a', now: i })).status).toBe(200);
    expect((await send({ who: 'a', now: 20 })).status).toBe(429);
    expect((await send({ who: 'b', now: 20 })).status).toBe(200);
    expect((await send({ who: 'a', now: 700_000 })).status).toBe(200);
  });
  it('does not forget a busy visitor when many others come', async () => {
    const at = 1e9;
    for (let i = 0; i < 4990; i++) await send({ who: `crowd${i}`, now: at });
    for (let i = 0; i < 15; i++) await send({ who: 'busy', now: at });
    for (let i = 0; i < 100; i++) await send({ who: `late${i}`, now: at });
    expect((await send({ who: 'busy', now: at + 1 })).status).toBe(429);
  }, 60_000);
  it('knows its own address, also after the rewrite', () => {
    expect(isPlate(new Request(`${ORIGIN}/api/index?path=plate`))).toBe(true);
    expect(isPlate(new Request(`${ORIGIN}/api/plate`))).toBe(true);
    expect(isPlate(new Request(`${ORIGIN}/api/index?path=auth/start`))).toBe(false);
  });
});

describe('what the model says', () => {
  it('is dropped when it makes no sense', () => {
    expect(readAnswer(JSON.stringify({ foods: [food({ grams: -5 }), food({ kcal: 99999 }), food({ name: 'zzqx', grams: 100, protein: 90, carbs: 90 }), food({ name: '' }), 'x', food()] }))).toHaveLength(1);
    expect(readAnswer('sorry')).toBeNull();
    expect(readAnswer(`\`\`\`json\n${JSON.stringify({ foods: [food()] })}\n\`\`\``)).toHaveLength(1);
  });
  it('takes a printed label as it is, unless it is impossible', () => {
    const read = (kcal: number) => readAnswer(JSON.stringify({ foods: [{ ...food({ name: 'white rice', grams: 30, kcal, protein: 7, carbs: 70, fat: 20 }), label: true }] }))![0];
    expect(read(490)).toMatchObject({ grams: 30, from: 'label', per100: [490, 7, 70, 20] });
    const bad = readAnswer(JSON.stringify({ foods: [{ ...food({ name: 'zzqx', grams: 100, protein: 90, carbs: 90 }), label: true }] }));
    expect(bad).toEqual([]);
  });
  it('cannot carry markup', () => expect(readAnswer(JSON.stringify({ foods: [food({ name: '<b>zzqx</b>' })] }))![0].en).not.toMatch(/[<>]/));
  it('turns dry rice into cooked rice, and names dishes in Arabic', () => {
    const read = (x: Parameters<typeof food>[0]) => readAnswer(JSON.stringify({ foods: [food(x)] }))![0];
    expect(read({ name: 'spiced rice', kcal: 360, protein: 7, carbs: 75, fat: 3 }).per100[0]).toBeLessThan(200);
    expect(read({ name: 'rice cakes', kcal: 390, protein: 8, carbs: 82, fat: 3 }).per100[0]).toBeGreaterThan(330);
    expect(read({ name: 'boiled eggs', grams: 200, kcal: 312, protein: 25, carbs: 2, fat: 22 }).per100[0]).toBeLessThan(180);
    expect(read({ name: 'Mansaf', ar: 'mansaf' }).ar).toBe('منسف');
  });
  it('understands values given for the whole portion', () => {
    const [f] = readAnswer(JSON.stringify({ foods: [food({ name: 'mansaf', grams: 600, kcal: 1860, protein: 90, carbs: 210, fat: 84 })] }))!;
    expect(f).toMatchObject({ grams: 600, from: 'table', per100: [169, 9, 16, 7.6] });
  });
  it('corrects energy that does not match the macros', () => expect(readAnswer(JSON.stringify({ foods: [food({ name: 'zzqx', kcal: 600, protein: 10, carbs: 10, fat: 1 })] }))![0].per100[0]).toBe(89));
});

describe('looking a food up', () => {
  it.each([
    ['falafel', [330, 13, 32, 18], /falafel/i, 230], ['mansaf', [190, 10, 17, 9], /mansaf/i, 120], ['chicken breast, grilled', [165, 31, 0, 3.6], /chicken breast/i, 130],
    ['fried egg', [196, 14, 1, 15], /egg/i, 150], ['pita bread', [275, 9, 56, 1.2], /pita/i, 220], ['hummus', [220, 8, 15, 14], /hummus/i, 140],
  ] as const)('%s', (name, guess, like, least) => {
    const f = lookUp(name, [...guess])!;
    expect(f.name).toMatch(like); expect(f.name).not.toMatch(/sandwich/i);
    expect(f.per100[0]).toBeGreaterThan(least);
  });
});

describe('a plate in the day', () => {
  const x = { id: 'photo', n: 1, name: 'أرز، دجاج', kcal: 500, protein: 40.5, carbs: 50, fat: 12 };
  it('keeps its own numbers', () => {
    expect(validExtra(x)).toBe(true);
    expect(extraMacros(x)).toEqual({ kcal: 500, protein: 40.5, carbs: 50, fat: 12 });
    expect(validExtra({ ...x, name: undefined })).toBe(false);
    expect(validExtra({ ...x, fat: 'a' })).toBe(false);
    expect(total([{ grams: 200, per100: [100, 10, 5, 2] }, { grams: 50, per100: [100, 0, 0, 10] }])).toEqual([250, 20, 10, 9]);
  });
  it('may be kept in the account', () => {
    expect(isRecord('2026-12', '2026-12-30', { extras: [x, { id: 'fries', n: 1 }] })).toBe(true);
    expect(isRecord('2026-12', '2026-12-30', { extras: [{ ...x, photo: 'data' }] })).toBe(false);
  });
});

describe('the range beside the total', () => {
  const row = (from: 'table' | 'label', kcal: number) => ({ en: 'x', ar: 'x', grams: 100, per100: [kcal, 0, 0, 0] as [number, number, number, number], from });
  it('is a quarter each way, and leaves printed labels alone', () => {
    expect(range([row('table', 400)])).toEqual([300, 500]);
    expect(range([row('table', 400)], 0.5)).toEqual([150, 250]);
    expect(range([row('table', 400), row('label', 100)])).toEqual([400, 600]);
    expect(range([row('label', 400)])).toBeNull();
  });
});

describe('the last plates', () => {
  const plateOf = (id: number, en: string) => ({ id, foods: [{ en, ar: en, grams: 100, per100: [100, 1, 1, 1] as [number, number, number, number], from: 'table' as const }] });
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); } });
  });
  afterEach(() => { vi.unstubAllGlobals(); });
  it('are newest first, twelve at most, and never the same meal twice', () => {
    for (let i = 0; i < 20; i++) keepPlate(plateOf(i, `food ${i}`));
    expect(readPlates().map((p) => p.id)).toEqual([19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8]);
    keepPlate(plateOf(30, 'Food 15'));
    expect(readPlates().map((p) => p.id).slice(0, 3)).toEqual([30, 19, 18]);
    expect(readPlates()).toHaveLength(12);
    expect(dropPlate(30)[0].id).toBe(19);
  });
  it('survive a broken store', () => {
    for (const v of ['{', '5', '[null]', '[{"id":1,"foods":[{"en":5}]}]', '[{"id":1,"foods":[]}]']) { localStorage.setItem(PLATES_KEY, v); expect(readPlates()).toEqual([]); }
  });
});
