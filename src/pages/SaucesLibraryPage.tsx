import { useEffect, useState } from 'react';
import RecipeCard from '../components/RecipeCard';
import { SAUCES } from '../data/sauces';
import { useTranslation } from '../i18n';

const PAGE = 24;
// The few made with wine have no Arabic text and stay out of the list.
const LIST = SAUCES.filter((s) => s.titleAr);
const KINDS: [id: string, en: string, ar: string][] = [['Sauce', 'Sauces', 'صلصات'], ['Dip', 'Dips', 'غموس'], ['Dressing', 'Dressings', 'صلصات سلطة'], ['Condiment', 'Condiments', 'إضافات'], ['Marinade', 'Marinades', 'تتبيلات']];

export default function SaucesLibraryPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [kind, setKind] = useState('');
  const [shown, setShown] = useState(PAGE);
  const list = LIST.filter((s) => !kind || s.category === kind);
  useEffect(() => { document.title = l('Sauces and dips | Zaytoun', 'الصلصات | زيتون'); });
  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{l('Sauces and dips', 'الصلصات والتتبيلات')}</h1>
      <p className="mt-2 text-[16px] text-ink-600">{l('One good sauce turns plain chicken and rice into dinner.', 'صلصة واحدة طيبة تجعل من الدجاج والأرز عشاءً كاملاً.')}</p>
      <div className="hide-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={l('Type', 'النوع')}>
        {KINDS.map(([id, en, arText]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => { setKind(kind === id ? '' : id); setShown(PAGE); }} className={`h-11 flex-none whitespace-nowrap border px-4 text-[15px] ${kind === id ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{l(en, arText)}</button>)}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 xl:grid-cols-4">{list.slice(0, shown).map((s, i) => <RecipeCard key={s.id} recipe={s} index={i} />)}</div>
      {list.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-outline mx-auto mt-10 flex">{l('Show more', 'اعرض المزيد')}</button>}
    </div>
  );
}
