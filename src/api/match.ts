import type { RecipeSummary } from '../types/recipe';
import { expandEnglishSynonyms, normalizeArabic, translateQuery } from '../lib/search-i18n';

export interface Entry {
  item: RecipeSummary;
  /** Categories it is found under; the first is the one shown. */
  cats: string[];
  title: string;
  words: string;
}

export const fold = (s: string) => normalizeArabic(s.toLowerCase());

/** Words a query may mean: as typed, in English, and with common synonyms. */
function readings(query: string): string[][] {
  const english = translateQuery(query);
  const words = (s: string) => fold(s).split(/\s+/).map((w) => w.replace(/^(?:وال|بال|لل|ال)(?=..)/, '')).filter(Boolean);
  const list = [words(query), words(english)];
  const extra = expandEnglishSynonyms(english).slice(english.length).trim();
  if (extra && !english.trim().includes(' ')) list.push(...extra.split(' ').map((w) => words(w)));
  return list.filter((w) => w.length > 0);
}
/** Short words must start a word: "تين" is not in "بروتين". */
const has = (text: string, word: string) => (word.length <= 4 ? new RegExp(`(?:^|[\\s,(-])(?:وال|بال|لل|ال|و|ب)?${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text) : text.includes(word));

/** Recipes whose title matches come first, then those that only use the words. */
export function matchRecipes(list: Entry[], query: string): Entry[] {
  const q = readings(query);
  const all = (text: string) => q.some((ws) => ws.every((w) => has(text, w)));
  return list
    .map((e) => [all(e.title) ? 2 : all(e.words) ? 1 : 0, e] as const)
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, e]) => e);
}
