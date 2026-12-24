import raw from './shorts.json';

export interface Short {
  id: string;
  /** Category id. */
  kind: string;
  channel: string;
  /** As its maker wrote it, without tags. Empty when nothing else was there. */
  title: string;
}

/** `query` finds matching recipes on the site; clips that are not about cooking have none. */
export interface ShortKind { id: string; en: string; ar: string; query?: string }

export const KINDS: ShortKind[] = [
  { id: 'burger', en: 'Burgers', ar: 'برغر', query: 'burger' },
  { id: 'pizza', en: 'Pizza', ar: 'بيتزا', query: 'pizza' },
  { id: 'fried-chicken', en: 'Fried chicken', ar: 'دجاج مقلي', query: 'crispy chicken' },
  { id: 'steak', en: 'Steak', ar: 'ستيك', query: 'steak' },
  { id: 'shawarma', en: 'Shawarma', ar: 'شاورما', query: 'shawarma' },
  { id: 'kebab', en: 'Kebab', ar: 'كباب', query: 'kebab' },
  { id: 'bbq', en: 'Barbecue', ar: 'شواء', query: 'bbq' },
  { id: 'pasta', en: 'Pasta', ar: 'باستا', query: 'pasta' },
  { id: 'noodles', en: 'Noodles', ar: 'نودلز', query: 'noodles' },
  { id: 'sandwich', en: 'Sandwiches', ar: 'ساندويتشات', query: 'sandwich' },
  { id: 'seafood', en: 'Seafood', ar: 'مأكولات بحرية', query: 'shrimp' },
  { id: 'fish', en: 'Fish', ar: 'سمك', query: 'fish' },
  { id: 'breakfast', en: 'Breakfast', ar: 'فطور', query: 'pancake' },
  { id: 'eggs', en: 'Eggs', ar: 'بيض', query: 'egg' },
  { id: 'bread', en: 'Bread', ar: 'خبز', query: 'bread' },
  { id: 'dessert', en: 'Desserts', ar: 'حلويات', query: 'pudding' },
  { id: 'cake', en: 'Cake', ar: 'كيك', query: 'cake' },
  { id: 'chocolate', en: 'Chocolate', ar: 'شوكولاتة', query: 'chocolate' },
  { id: 'ice-cream', en: 'Ice cream', ar: 'آيس كريم', query: 'ice cream' },
  { id: 'coffee', en: 'Coffee', ar: 'قهوة', query: 'coffee' },
  { id: 'smoothie', en: 'Smoothies', ar: 'سموثي', query: 'smoothie' },
  { id: 'drinks', en: 'Cold drinks', ar: 'مشروبات باردة', query: 'iced' },
  { id: 'levant', en: 'Levantine', ar: 'شامي', query: 'levant' },
  { id: 'egyptian', en: 'Egyptian', ar: 'مصري', query: 'egyptian' },
  { id: 'falafel', en: 'Falafel', ar: 'فلافل', query: 'falafel' },
  { id: 'mansaf', en: 'Mansaf', ar: 'منسف', query: 'mansaf' },
  { id: 'kabsa', en: 'Kabsa', ar: 'كبسة', query: 'kabsa' },
  { id: 'korean', en: 'Korean', ar: 'كوري', query: 'korean' },
  { id: 'indian', en: 'Indian', ar: 'هندي', query: 'curry' },
  { id: 'mexican', en: 'Mexican', ar: 'مكسيكي', query: 'burrito' },
  { id: 'italian', en: 'Italian', ar: 'إيطالي', query: 'pasta' },
  { id: 'sushi', en: 'Sushi', ar: 'سوشي', query: 'sushi' },
  { id: 'ramen', en: 'Ramen', ar: 'رامن', query: 'ramen' },
  { id: 'tacos', en: 'Tacos', ar: 'تاكو', query: 'tacos' },
  { id: 'dumpling', en: 'Dumplings', ar: 'دامبلنغ', query: 'dumpling' },
  { id: 'curry', en: 'Curry', ar: 'كاري', query: 'curry' },
  { id: 'street-food', en: 'Street food', ar: 'أكل الشارع', query: 'wrap' },
  { id: 'kitchen', en: 'From the kitchen', ar: 'من المطبخ' },
  { id: 'tasting', en: 'Tasting', ar: 'تجارب أكل' },
];
export const KIND_BY_ID = new Map(KINDS.map((k) => [k.id, k]));

/** Vertical clips only. Each one was checked with YouTube on 24/12/2026. */
export const SHORTS: Short[] = (raw.list as [string, number, number, string][]).map(([id, k, c, title]) => (
  { id, kind: raw.categories[k], channel: raw.channels[c], title }
));
export const SHORT_BY_ID = new Map(SHORTS.map((s) => [s.id, s]));

/** The real vertical picture of a clip, not the wide one with side bars. */
export const poster = (id: string) => `https://i.ytimg.com/vi/${id}/oar2.jpg`;

/** Dishes a title may name, so "Shakshuka" opens shakshuka and not any egg recipe. */
const DISHES = ['shakshuka', 'koshari', 'biryani', 'kibbeh', 'croissant', 'salmon', 'quesadilla', 'omelette', 'waffle', 'pancake', 'lasagna', 'brisket', 'hummus', 'cookie', 'brownie', 'cheesecake', 'burrito', 'butter chicken', 'bibimbap', 'fried rice', 'pho', 'ful', 'donut', 'sushi', 'creme brulee', 'manakish', 'french toast', 'mac and cheese', 'fattoush', 'tabbouleh', 'burger', 'pizza', 'shawarma', 'kebab', 'steak', 'taco', 'ramen', 'pasta', 'noodle', 'dumpling', 'curry', 'falafel', 'smoothie', 'shrimp', 'chocolate', 'cake', 'sandwich'];
const SPELLED: Record<string, string> = { koshary: 'koshari', kushari: 'koshari', omelet: 'omelette', omelets: 'omelette', shakshouka: 'shakshuka', doughnut: 'donut', kibbe: 'kibbeh', manaeesh: 'manakish', manakeesh: 'manakish', prawn: 'shrimp', prawns: 'shrimp', smashburger: 'burger', carbonara: 'pasta', spaghetti: 'pasta', alfredo: 'pasta', kabab: 'kebab', kebap: 'kebab', birria: 'taco', 'crème': 'creme', 'brûlée': 'brulee' };

/** What to search the recipes for, the closest first. */
export function searchesFor(s: Short): string[] {
  const words = ` ${s.title.toLowerCase().split(/[^\p{L}]+/u).map((w) => SPELLED[w] ?? w).join(' ')} `;
  const named = DISHES.filter((d) => words.includes(` ${d} `) || words.includes(` ${d}s `)).slice(0, 2);
  const kind = KIND_BY_ID.get(s.kind)?.query;
  return [...new Set(kind ? [...named, kind] : named)];
}
