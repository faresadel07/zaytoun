/** The example day on the home page. The numbers are checked against the recipes in tests/day.test.ts. */
export interface Part { key: string; slot: string; title: string; facts: string; image: string; to: string }

/** Photos that also exist in full height for a phone, and wide for a laptop. */
export const TALL: Record<string, string> = {
  '/fitness-extra/shakshuka-fitness.jpg': '/day/shakshuka', '/arab-fit/musakhan.webp': '/day/musakhan', '/arab-fit/koshari.webp': '/day/koshari', '/arab-fit/mansaf.webp': '/day/mansaf', '/day/dumbbells.webp': '/day/dumbbells',
};

export const EXAMPLE = [
  { id: 'shakshuka-fitness', slot: ['Breakfast', 'الفطور'], title: ['High protein shakshuka', 'شكشوكة ببروتين عالٍ'], kcal: 420, protein: 32, image: '/fitness-extra/shakshuka-fitness.jpg' },
  { id: 'af-musakhan', slot: ['Lunch', 'الغداء'], title: ['Musakhan', 'مسخّن'], kcal: 691, protein: 50, image: '/arab-fit/musakhan.webp' },
  { id: 'af-koshari', slot: ['Dinner', 'العشاء'], title: ['Koshari', 'كشري'], kcal: 608, protein: 23, image: '/arab-fit/koshari.webp' },
] as const;

export const facts = (kcal: number, protein: number, ar: boolean) => (ar ? `${kcal} سعرة، ${protein} غ بروتين` : `${kcal} kcal, ${protein} g protein`);

/** Breakfast in the morning, lunch at noon, training in the afternoon, dinner at night. */
export const nowIn = (hour: number, parts: number) => Math.min(parts - 1, hour < 4 ? parts - 1 : hour < 11 ? 0 : hour < 16 ? 1 : hour < 19 ? parts - 2 : parts - 1);

export function exampleDay(ar: boolean): Part[] {
  const n = ar ? 1 : 0;
  const meals = EXAMPLE.map((m) => ({ key: m.id, slot: m.slot[n], title: m.title[n], facts: facts(m.kcal, m.protein, ar), image: m.image, to: `/recipe/fr-${m.id}` }));
  const training = { key: 'training', slot: ar ? 'التمرين' : 'Training', title: ar ? 'صدر وأكتاف وترايسبس' : 'Chest, shoulders, triceps', facts: ar ? 'كل حركة بصور وشرح' : 'Every move with photos and steps', image: '/day/dumbbells.webp', to: '/workouts' };
  return [meals[0], meals[1], training, meals[2]];
}
