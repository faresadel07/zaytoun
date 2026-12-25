import { expect, test } from 'vitest';
import { splitAmount } from '../src/lib/amount';

test('weights stand apart from the ingredient, spoons and cups stay in the sentence', () => {
  expect(splitAmount('500 غم فول مطبوخ')).toEqual({ amount: '500 غم', name: 'فول مطبوخ' });
  expect(splitAmount('100 g feta cheese, crumbled')).toEqual({ amount: '100 g', name: 'feta cheese, crumbled' });
  expect(splitAmount('1.4 litres water')).toEqual({ name: '1.4 litres water' });
  expect(splitAmount('700 مل ماء').amount).toBe('700 مل');
  expect(splitAmount('2 garlic cloves')).toEqual({ name: '2 garlic cloves' });
  expect(splitAmount('ملح وفلفل أسود')).toEqual({ name: 'ملح وفلفل أسود' });
});
