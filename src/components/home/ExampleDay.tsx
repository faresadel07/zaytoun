import { Link } from 'react-router-dom';
import { ARAB_FIT_RECIPES } from '../../data/arab-fit-recipes';
import { useTranslation } from '../../i18n';

const DAY: [id: string, en: string, ar: string][] = [
  ['af-ful-tahini', 'Breakfast', 'الفطور'], ['af-molokhia', 'Lunch', 'الغداء'], ['af-mutabbal', 'Snack', 'سناك'], ['af-maqluba', 'Dinner', 'العشاء'],
];

/** Shown until the visitor has a plan of their own. */
export default function ExampleDay() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const meals = DAY.flatMap(([id, en, arName]) => {
    const r = ARAB_FIT_RECIPES.find((x) => x.id === id);
    return r ? [{ r, slot: ar ? arName : en }] : [];
  });
  const sum = (k: 'calories' | 'protein') => Math.round(meals.reduce((n, m) => n + m.r[k], 0));
  return (
    <section className="border border-ink-100 p-5 md:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{ar ? 'مثال ليوم واحد' : 'An example day'}</h2>
        <p className="text-[15px] tabular-nums text-ink-500">{ar ? `${sum('calories')} سعرة، ${sum('protein')} غ بروتين` : `${sum('calories')} kcal, ${sum('protein')} g protein`}</p>
      </div>
      <ul className="mt-3">
        {meals.map(({ r, slot }) => (
          <li key={r.id} className="border-t border-ink-100">
            <Link to={`/recipe/fr-${r.id}`} className="group flex items-center gap-4 py-3">
              <img src={r.image} alt="" width={72} height={72} className="h-[72px] w-[72px] flex-none object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] text-ink-500">{slot}</span>
                <span className="block text-[16px] font-semibold leading-snug group-hover:text-sage-600">{ar ? r.titleAr : r.title}</span>
              </span>
              <span className="flex-none text-end text-[14px] tabular-nums leading-relaxed text-ink-500">{r.calories} {ar ? 'سعرة' : 'kcal'}<br />{Math.round(r.protein)} {ar ? 'غ بروتين' : 'g protein'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
