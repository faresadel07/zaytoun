import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { measureAr } from '../src/lib/measure-ar';

const line = (m: string, name: string) => { const o = measureAr(m, name); return [o.measure, o.name].filter(Boolean).join(' '); };

it('writes amounts the way Arabic counts', () => {
  expect(line('1 cup', 'ماء')).toBe('كوب ماء');
  expect(line('2 tbsp', 'زيت')).toBe('ملعقتان كبيرتان زيت');
  expect(line('3 cloves crushed', 'ثوم')).toBe('3 فصوص ثوم، مهروس');
  expect(line('2 diced', 'طماطم')).toBe('2 طماطم، مقطعة');
  expect(line('175g/6oz', 'طحين')).toBe('175 غ طحين');
  expect(line('2 x 400g tins', 'حمص')).toBe('2 × 400 غ حمص');
  expect(line('To taste', 'ملح')).toBe('ملح، حسب الرغبة');
  expect(line('Juice of 1', 'ليمون')).toBe('عصير 1 ليمون');
});
it('keeps every number, and leaves no English, across the whole library', () => {
  const hidden = new Set(JSON.parse(readFileSync('src/data/mealdb-index.json', 'utf8')).filter((r: { x?: 1 }) => r.x).map((r: { id: string }) => r.id));
  const wrong: string[] = [];
  const check = (measure: string, name: string) => {
    const out = line(measure, name);
    const first = measure.match(/\d+(?:\.\d+)?/)?.[0];
    if (/[a-z]{2,}/i.test(out) || (first && measure !== '3rd' && Number(first) > 2 && !out.includes(first))) wrong.push(`${measure} => ${out}`);
  };
  for (const f of readdirSync('public/meals')) {
    if (hidden.has(f.replace('.json', ''))) continue;
    for (const i of JSON.parse(readFileSync(`public/meals/${f}`, 'utf8')).ar.ingredients) if (i.measure) check(i.measure, i.name);
  }
  for (const c of JSON.parse(readFileSync('src/data/cocktaildb-cache.json', 'utf8'))) for (const i of c.ingredients) if (i.measure) check(i.measure, 'عصير');
  expect([...new Set(wrong)]).toEqual([]);
});
