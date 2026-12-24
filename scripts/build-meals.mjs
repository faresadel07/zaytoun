/**
 * Turns the two big TheMealDB caches (English and Arabic) into what the site
 * loads: one small index for lists and search, and one file per recipe that is
 * only fetched when that recipe is opened.
 *
 * Run after fetch-mealdb.mjs:  node scripts/build-meals.mjs
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { analyse } from '../src/coach/diet.ts';
import { clean } from './clean-arabic.mjs';

const root = new URL('../', import.meta.url);
const read = async (p) => JSON.parse(await readFile(new URL(p, root), 'utf8'));
const { meals } = await read('src/data/mealdb-cache.json');
const arabic = await read('src/data/mealdb-cache-ar.json');
// Names written by hand: the automatic ones turned blackberries into phones.
const text = (p) => readFile(new URL(p, root), 'utf8');
const TITLES = new Map((await text('scripts/titles-ar.txt')).trim().split(/\r?\n/).map((l) => [l.slice(0, 5), l.slice(6)]));
const INGREDIENTS = new Map((await text('scripts/ingredients-ar.txt')).trim().split(/\||\r?\n/).map((l) => l.split('=')));

// The source mixes country names and adjectives; filters need one spelling.
const AREA = {
  France: 'French', India: 'Indian', Netherlands: 'Dutch', Norway: 'Norwegian', 'United States': 'American', Australia: 'Australian',
  Argentina: 'Argentine', Venezuela: 'Venezuelan', Slovakia: 'Slovak', undefined: '', null: '', Unknown: '',
};
const PORK_BY_DEFAULT = /\b(?:sausages?|sausagemeat|black pudding|frankfurters?|hot ?dogs?|mortadella|speck|cider|calvados|guinness|madeira|grand marnier|cointreau|irish cream|kahlua)\b/;
const SAFE_SAUSAGE = /\b(?:beef|chicken|turkey|lamb|vegetarian|vegan|veggie) (?:sausages?|hot ?dogs?|frankfurters?)\b|cider vinegar/g;

const lines = (m) => {
  const out = [];
  for (let i = 1; i <= 20; i++) {
    const name = m[`strIngredient${i}`]?.trim(); const measure = m[`strMeasure${i}`]?.trim();
    if (name) out.push({ name, ...(measure ? { measure } : {}) });
  }
  return out;
};

const index = [];
const dir = new URL('public/meals/', root);
await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
let hidden = 0;
for (const m of meals) {
  const ingredients = lines(m);
  const names = ingredients.map((i) => i.name.toLowerCase());
  const words = [m.strMeal, ...names, m.strInstructions ?? ''].join(' ; ').toLowerCase();
  const halal = analyse(m.strMeal, [...names, m.strInstructions ?? '']).halal && !PORK_BY_DEFAULT.test(words.replace(SAFE_SAUSAGE, ' ')) && m.strCategory !== 'Pork';
  if (!halal) hidden++;
  const area = AREA[m.strArea] ?? m.strArea ?? '';
  const ar = arabic[m.idMeal];
  index.push({
    id: m.idMeal, t: m.strMeal, a: TITLES.get(m.idMeal) ?? ar?.title ?? '', img: m.strMealThumb.replace('https://www.themealdb.com/images/media/meals/', ''),
    c: m.strCategory ?? '', r: area, n: names.join(','), ...(m.strYoutube?.trim() ? { v: 1 } : {}), ...(halal ? {} : { x: 1 }),
  });
  await writeFile(new URL(`${m.idMeal}.json`, dir), JSON.stringify({
    ingredients, instructions: m.strInstructions ?? '', tags: m.strTags ?? '', youtube: m.strYoutube ?? '', source: m.strSource ?? '',
    ...(ar ? { ar: { ingredients: ingredients.map(({ name, measure }, i) => ({ name: INGREDIENTS.get(name.toLowerCase()) ?? ar.ingredients[i]?.name ?? name, ...(measure ? { measure } : {}) })), steps: ar.steps.map(clean) } } : {}),
  }));
}
await writeFile(new URL('src/data/mealdb-index.json', root), JSON.stringify(index));
console.log(`${index.length} recipes, ${hidden} left out of lists (pork or alcohol).`);
