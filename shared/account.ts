/**
 * What an account keeps, agreed between the page and the server.
 *
 * Everything is a named record inside a part. A part is one document:
 *   plan      main, fix, bought
 *   saved     r:<recipe id> for each saved recipe, and shorts
 *   2026-12   one record for each day of that month, named by its date
 * The log grows for years, so it is split by month and no document ever fills up.
 */
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type Records = Record<string, Json>;

/** Changes to one part: records to write, and names to remove. */
export interface Patch { set: Records; del: string[] }
/** `built` is the age of the site that last wrote the part, so an older open page knows to step back. */
export interface Part { built: number; records: Records }

export interface Pull {
  uid: string;
  name: string;
  email: string;
  rev: number;
  /** Only parts written after the revision that was asked about. */
  parts: Record<string, Part>;
  /** The revision asked about is not from this account: start over. */
  reset?: true;
}
/** `uid` guards against a page that still remembers another account. */
export interface Push { uid: string; since: number; built: number; parts: Record<string, Patch> }
export type ErrorCode = 'bad_request' | 'unauthorized' | 'gone' | 'conflict' | 'too_many' | 'too_large' | 'not_found' | 'unavailable';

export const MAX_BODY = 2_000_000;
/** Letters in one part. A document may hold a million bytes, and an Arabic letter takes two. */
export const MAX_PART = 400_000;
export const MAX_PARTS = 40;

const DAY = /^(20\d\d)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const isDay = (v: unknown): v is string => typeof v === 'string' && DAY.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
export const isPart = (id: string) => id === 'plan' || id === 'saved' || /^20\d\d-(0[1-9]|1[0-2])$/.test(id);

export const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const name = (v: string) => v.length > 0 && v.length <= 120 && !/^__.*__$/.test(v) && !/\p{C}/u.test(v);
const only = (v: Record<string, unknown>, keys: readonly string[]) => Object.keys(v).every((k) => keys.includes(k));

/** Plain data the database can hold: no lists directly inside lists, nothing very deep or very long. */
export function isTame(v: unknown, depth = 0, inList = false): v is Json {
  if (v === null || typeof v === 'boolean') return true;
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v === 'string') return v.length <= 2000 && !/\p{Cs}/u.test(v);
  if (depth > 9) return false;
  if (Array.isArray(v)) return !inList && v.length <= 2000 && v.every((x) => isTame(x, depth + 1, true));
  return isObj(v) && Object.entries(v).every(([k, x]) => name(k) && isTame(x, depth + 1));
}

const SLOTS = ['breakfast', 'lunch', 'dinner', 'snack1', 'snack2'];
const isEaten = (v: unknown) => isObj(v) && Object.entries(v).every(([k, m]) => SLOTS.includes(k) && Array.isArray(m) && m.length === 4 && m.every((x) => num(x, 0, 20_000)));
const isExtras = (v: unknown) => Array.isArray(v) && v.length <= 100 && v.every((x) => isObj(x) && only(x, ['id', 'n', 'kcal', 'name', 'protein', 'carbs', 'fat']) && typeof x.id === 'string' && x.id.length <= 60 && num(x.n, 0, 20) && (x.kcal === undefined || num(x.kcal, 0, 5000))
  && (x.name === undefined || (typeof x.name === 'string' && name(x.name))) && [x.protein, x.carbs, x.fat].every((g) => g === undefined || num(g, 0, 1000)));
const isSets = (v: unknown) => Array.isArray(v) && v.length <= 50 && v.every((x) => isObj(x) && only(x, ['kg', 'reps']) && num(x.kg, 0, 1000) && num(x.reps, 0, 10_000));
const isDayRecord = (v: unknown) => isObj(v) && only(v, ['eaten', 'water', 'extras', 'sets', 'kg'])
  && (v.eaten === undefined || isEaten(v.eaten)) && (v.water === undefined || num(v.water, 0, 100)) && (v.extras === undefined || isExtras(v.extras))
  && (v.sets === undefined || (isObj(v.sets) && Object.keys(v.sets).length <= 200 && Object.values(v.sets).every(isSets)))
  && (v.kg === undefined || num(v.kg, 20, 400));

const strings = (v: unknown, max: number): v is string[] => Array.isArray(v) && v.length <= max && v.every((x) => typeof x === 'string' && x.length <= 120);
/** A saved recipe becomes a link and a picture, so neither may lead anywhere unexpected. */
const isCard = (v: unknown) => isObj(v) && typeof v.id === 'string' && typeof v.title === 'string' && typeof v.source === 'string' && num(v.at, 0, 1e14)
  && (v.href === undefined || (typeof v.href === 'string' && /^\/(?![/\\])/.test(v.href)))
  && (v.image === undefined || (typeof v.image === 'string' && /^(https:\/\/|\/(?![/\\])|$)/.test(v.image)));
const isMain = (v: unknown) => isObj(v) && isObj(v.profile) && isObj(v.training) && Array.isArray(v.week) && v.week.length === 7 && num(v.edited, 0, 1e14);
const isFix = (v: unknown) => isObj(v) && isDay(v.date) && Array.isArray(v.meals) && strings(v.skipped, 10);

/** Whether one record may be kept under this name. The page asks before sending, the server before writing. */
export function isRecord(part: string, key: string, v: unknown): v is Json {
  if (!name(key) || !isTame(v)) return false;
  if (part === 'plan') return key === 'main' ? isMain(v) : key === 'fix' ? isFix(v) : key === 'bought' && strings(v, 500);
  if (part === 'saved') return key === 'shorts' ? strings(v, 2000) : key.startsWith('r:') && isCard(v) && (v as { id: string }).id === key.slice(2);
  return isDay(key) && key.startsWith(`${part}-`) && isDayRecord(v);
}

/** The same text for the same content, whatever order it was written in. The database sorts names. */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map((x) => canonical(x === undefined ? null : x)).join()}]`;
  if (isObj(v)) return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join()}}`;
  return JSON.stringify(v ?? null);
}
