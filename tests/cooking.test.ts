import { describe, expect, it } from 'vitest';
import { analyse, allowed } from '../src/coach/diet';
import { parseIngredient } from '../src/coach/ingredients';
import { parseQty, scaleLine, scaleMeasure } from '../src/lib/scale';
import { detectTimers, fmtRemaining } from '../src/lib/timer';
import { catalogue, findRecipes } from '../src/api/catalogue';

const grams = (line: string) => Math.round(parseIngredient(line)?.grams ?? -1);

describe('reading ingredients', () => {
  it('weights', () => {
    expect(grams('200 g chicken breast')).toBe(200);
    expect(grams('1 lb ground beef')).toBeCloseTo(454, -1);
    expect(grams('1 can (15 ounces) black beans')).toBeCloseTo(425, -1);
    expect(grams('4 6-ounce chicken thighs')).toBeCloseTo(680, -1);
  });
  it('is not fooled by words inside words', () => {
    const plain = { diet: 'vegan' as const, avoid: [] };
    expect(allowed(analyse('Eggplant stew', ['1 eggplant', '2 tomatoes']), plain)).toBe(true);
    expect(allowed(analyse('Omelette', ['3 eggs']), plain)).toBe(false);
    expect(allowed(analyse('Toast', ['1 tbsp peanut butter']), { diet: 'all', avoid: ['dairy'] })).toBe(true);
    expect(allowed(analyse('Toast', ['1 tbsp peanut butter']), { diet: 'all', avoid: ['nuts'] })).toBe(false);
  });
});

describe('scaling', () => {
  it('reads fractions', () => {
    expect(parseQty('1 1/2 cups')!.value).toBeCloseTo(1.5);
    expect(parseQty('½ tsp')!.value).toBeCloseTo(0.5);
  });
  it('scales measures', () => {
    expect(scaleMeasure('200 g', 2)).toBe('400 g');
    expect(scaleMeasure('to taste', 2)).toBe('to taste');
  });
  it('scales Arabic lines', () => {
    expect(scaleLine('200 غ دجاج', 2, 'original')).toBe('400 غ دجاج');
    expect(scaleLine('ملعقة كبيرة زيت', 2, 'original', '1 tbsp oil')).toContain('2');
  });
});

describe('timers', () => {
  it('finds times in both languages', () => {
    expect(detectTimers('Bake for 20 to 25 minutes.')[0].seconds).toBe(1500);
    expect(detectTimers('اتركه 10 دقائق ثم قلّبه.')[0].seconds).toBe(600);
    expect(detectTimers('Add 2 eggs.')).toHaveLength(0);
  });
  it('formats what is left', () => { expect(fmtRemaining(65)).toBe('1:05'); expect(fmtRemaining(3661)).toBe('1:01:01'); });
});

describe('recipe catalogue', () => {
  it('has unique ids, a title in both languages and a picture', async () => {
    const all = await catalogue();
    expect(all.length).toBeGreaterThan(1000);
    expect(new Set(all.map((e) => e.item.id)).size).toBe(all.length);
    expect(all.filter(({ item: r }) => !r.title || !/[\u0600-\u06FF]/.test(r.titleAr ?? '') || !r.image).map((e) => `${e.item.id}: ${e.item.title}`)).toEqual([]);
  });
  it('finds a dish by its Arabic or English name', async () => {
    expect((await findRecipes({ query: 'منسف' }))[0].titleAr).toContain('منسف');
    expect((await findRecipes({ query: 'mansaf' }))[0].title.toLowerCase()).toContain('mansaf');
  });
});
