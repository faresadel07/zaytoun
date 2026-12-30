/** Finds a food in the tables by its English name. */
import type { Per100 } from '../shared/plate.js';
import dishes from './dishes.js';
import usda from './usda.js';

/** Words that say how something was recorded, not what it is. */
const NOISE = new Set('a an and as at by for from in into is made nfs no not ns of on or other style the to type with without added fat method cooking cooked fresh raw restaurant eaten skin plain regular piece pieces slice slices sliced whole homemade'.split(' '));
const stem = (w: string) => (w.length > 4 && w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.length > 4 && /(?:oes|shes|ches|xes)$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const SAME: Record<string, string> = { yoghurt: 'yogurt', foul: 'ful', foule: 'ful', mudammas: 'medames', flatbread: 'pita', aubergine: 'eggplant', courgette: 'zucchini', chips: 'french fry', fries: 'french fry', prawn: 'shrimp', grilled: 'baked', roasted: 'baked', broiled: 'baked', capsicum: 'pepper', soda: 'soft drink', garbanzo: 'chickpea' };
export const words = (s: string) => [...new Set((s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g, '').match(/[a-z]+/g) ?? []).flatMap((w) => (SAME[w] ?? SAME[stem(w)] ?? w).split(' ')).filter((w) => w.length > 1 && !NOISE.has(w)).map(stem))];

interface Row { name: string; per100: Per100; words: string[]; own: boolean }
let table: { rows: Row[]; weight: (w: string) => number } | undefined;
function load() {
  const read = (text: string, own: boolean): Row[] => text.split('\n').map((line) => {
    const [name, ...n] = line.split('|');
    return { name, per100: n.map(Number) as Per100, words: words(name), own };
  });
  const rows = [...read(dishes, true), ...read(usda, false)];
  const seen = new Map<string, number>();
  for (const r of rows) for (const w of r.words) seen.set(w, (seen.get(w) ?? 0) + 1);
  // A rare word such as "falafel" says more than "sauce".
  return { rows, weight: (w: string) => Math.log(1 + rows.length / (seen.get(w) ?? 0.5)) };
}

/** How far two foods are apart in energy and macros, 0 for the same. */
const apart = (a: Per100, b: Per100) => Math.abs(a[0] - b[0]) / Math.max(60, a[0], b[0]) + (Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) + Math.abs(a[3] - b[3])) / 120;

/**
 * The closest food by name. The model's own guess decides between rows with
 * similar names, and turns down a row that shares the words but is another food.
 */
export function lookUp(name: string, guess: Per100): { name: string; per100: Per100 } | null {
  table ??= load();
  const { rows, weight } = table;
  const asked = words(name);
  if (!asked.length) return null;
  const sum = (list: string[]) => list.reduce((n, w) => n + weight(w), 0);
  const all = sum(asked);
  let best: Row | null = null; let score = 0; let exact = false;
  for (const r of rows) {
    const shared = r.words.filter((w) => asked.includes(w));
    if (!shared.length) continue;
    const both = sum(shared);
    const same = shared.length === asked.length && shared.length === r.words.length;
    // What was asked for matters most; words nobody asked for count against a row.
    const fit = (both / all) * 0.7 + (both / sum(r.words)) * 0.3 - apart(r.per100, guess) * 0.35 + (r.own ? 0.05 : 0) + (same ? 0.2 : 0);
    if (both / all >= 0.6 && fit > score) { best = r; score = fit; exact = same; }
  }
  // With the very same name, the table is right and the guess was off.
  return best && score > 0.5 && (exact || apart(best.per100, guess) < 0.75) ? { name: best.name, per100: best.per100 } : null;
}
