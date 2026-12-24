import { readdirSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import drinks from '../src/data/cocktaildb-cache.json';
import { measureAr } from '../src/lib/measure-ar';
import { checkSheets, nutrition } from './recipe-pdf-cases';

interface Line { name: string; measure?: string }
interface Meal { instructions: string; ingredients: Line[]; ar?: { ingredients: Line[]; steps: string[] } }
const folder = new URL('../public/meals/', import.meta.url);
const meals = readdirSync(folder).filter((f) => /^\d+\.json$/.test(f)).map((f) => ({ id: f, ...(JSON.parse(readFileSync(new URL(f, folder), 'utf8')) as Meal) }));
const line = (i: Line, ar: boolean) => { const x = ar && i.measure ? measureAr(i.measure, i.name) : i; return [x.measure, x.name].filter(Boolean).join(' '); };

it.each(['ar', 'en'] as const)('the files of the world recipes are complete, %s', (lang) => {
  const cold = lang === 'en' ? drinks.map((d) => ({ title: d.title, image: d.image, facts: ['1'], ingredients: d.ingredients.map((i) => line(i, false)), steps: [d.instructions] })) : [];
  checkSheets([...cold, ...meals.flatMap((m) => {
    const text = lang === 'ar' ? m.ar : { ingredients: m.ingredients, steps: m.instructions.split(/\r?\n|\r/).filter((s) => s.trim()) };
    return text ? [{ title: m.id, image: 'x', facts: ['4'], nutrition, ingredients: text.ingredients.map((i) => line(i, lang === 'ar')), steps: text.steps }] : [];
  })], lang);
}, 60_000);
