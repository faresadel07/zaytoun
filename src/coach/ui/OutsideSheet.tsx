import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Minus, Plus, Search } from 'lucide-react';
import { Sheet } from '../../components/Sheet';
import { plain } from '../../lib/plain';
import { dayMacros } from '../meals';
import { CUSTOM, OUTSIDE, PHOTO, OUTSIDE_BY_ID, extraMacros, type Extra } from '../outside';
import { changeToday, eatenOn, mealsToday, type CoachState } from '../store';
import { useL } from './helpers';

/** Write down food from outside the plan; the rest of today changes around it. */
export default function OutsideSheet({ s, today, weekday, onClose }: { s: CoachState; today: string; weekday: number; onClose: () => void }) {
  const { ar, l } = useL();
  const [q, setQ] = useState('');
  const [own, setOwn] = useState('');
  const mine = s.extras?.[today] ?? [];
  const save = (extras: Extra[]) => changeToday(today, weekday, { extras });
  const add = (id: string) => save(mine.some((x) => x.id === id) ? mine.map((x) => (x.id === id ? { ...x, n: Math.min(20, x.n + 1) } : x)) : [...mine, { id, n: 1 }]);
  const less = (i: number) => save(mine.flatMap((x, j) => (j !== i ? [x] : x.n > 1 ? [{ ...x, n: x.n - 1 }] : [])));
  const words = plain(q).split(' ').filter(Boolean);
  const list = OUTSIDE.filter((f) => words.every((w) => plain(`${f.ar} ${f.en}`).includes(w)));

  const target = s.week[weekday].target.kcal;
  const eaten = s.eaten[today] ?? {};
  const skipped = s.fix?.date === today ? s.fix.skipped : [];
  const left = mealsToday(s, today, weekday).filter((m) => !eaten[m.slot] && !skipped.includes(m.slot));
  const end = Math.round(eatenOn(s, today).kcal + dayMacros({ weekday, target: s.week[weekday].target, meals: left }).kcal);
  const over = end - target;
  const energy = Number(own);

  return (
    <Sheet title={l('Ate something else', 'أكلت شيئًا آخر')} onClose={onClose}>
      {mine.length > 0 ? (
        <section className="mb-6 bg-sage-50 p-4">
          <ul>
            {mine.map((x, i) => (
              <li key={`${x.id}${i}`} className="flex items-center justify-between gap-3 text-[16px]">
                <span className="min-w-0"><span className="font-medium">{x.id === PHOTO ? x.name : x.id === CUSTOM ? l('Something else', 'شيء آخر') : OUTSIDE_BY_ID.get(x.id)?.[ar ? 'ar' : 'en']}</span><span className="ms-2 text-[14px] tabular-nums text-ink-500">{x.n > 1 ? `${x.n} × ` : ''}{Math.round(extraMacros({ ...x, n: 1 }).kcal)} {l('kcal', 'سعرة')}</span></span>
                <button type="button" onClick={() => less(i)} aria-label={l('Remove one', 'احذف واحدة')} className="-me-2 grid h-11 w-11 flex-none place-items-center text-ink-600"><Minus className="h-5 w-5" /></button>
              </li>
            ))}
          </ul>
          <p role="status" className="mt-2 border-t border-sage-600/30 pt-3 text-[15px] leading-relaxed text-ink-700">
            {over > target * 0.05
              ? l(`We made what is left today as small as is sensible. You end about ${over} kcal over, and that is fine: carry on with your plan tomorrow.`, `صغّرنا ما بقي من يومك قدر المعقول. ستزيد نحو ${over} سعرة، ولا بأس: أكمل خطتك غدًا كالمعتاد.`)
              : l(`We changed the rest of today around it. You still end at about ${end} kcal.`, `عدّلنا ما بقي من يومك على أساسه، وستنهيه بنحو ${end} سعرة.`)}
          </p>
        </section>
      ) : <p className="text-[15px] leading-relaxed text-ink-600">{l('Tap what you had. The amounts of the meals you have left change so the day still works out.', 'اضغط على ما أكلته، فتتغير كميات وجباتك الباقية ليبقى يومك مضبوطًا.')}</p>}
      <Link to="/scan" className="mt-5 flex min-h-[56px] items-center gap-4 border border-ink-200 px-4 text-[16px] font-medium hover:border-ink-900"><Camera aria-hidden className="h-5 w-5 flex-none text-sage-600" />{l('Read it from a photo', 'صوّر طبقك ونحسبه لك')}</Link>
      <label className="my-5 flex h-12 items-center gap-3 bg-cream-100 px-4 focus-within:ring-2 focus-within:ring-sage-600">
        <Search aria-hidden className="h-[18px] w-[18px] flex-none text-ink-500" /><span className="sr-only">{l('Search food', 'ابحث عن أكلة')}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l('Search', 'ابحث')} className="h-full w-full min-w-0 bg-transparent text-[16px] outline-none placeholder:text-ink-500" />
      </label>
      <ul className="border-t border-ink-100 sm:columns-2 sm:gap-8">
        {list.map((f) => (
          <li key={f.id} className="break-inside-avoid border-b border-ink-100">
            <button type="button" onClick={() => add(f.id)} className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2 text-start text-[16px]">
              <span className="min-w-0">{ar ? f.ar : f.en}</span>
              <span className="flex flex-none items-center gap-3 text-[14px] tabular-nums text-ink-500">{f.kcal} {l('kcal', 'سعرة')}<Plus aria-hidden className="h-4 w-4 text-sage-600" /></span>
            </button>
          </li>
        ))}
      </ul>
      <form className="mt-6" onSubmit={(e) => { e.preventDefault(); if (energy > 0 && energy <= 5000) { save([...mine, { id: CUSTOM, n: 1, kcal: Math.round(energy) }]); setOwn(''); } }}>
        <label htmlFor="own-kcal" className="mb-2 block text-[15px] font-semibold">{l('Not in the list? Write its calories', 'ليس في القائمة؟ اكتب سعراته')}</label>
        <div className="flex gap-2">
          <input id="own-kcal" inputMode="numeric" dir="ltr" value={own} onChange={(e) => setOwn(e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '').slice(0, 4))} className="h-12 w-32 border border-ink-200 bg-transparent px-3.5 text-lg tabular-nums outline-none focus:border-sage-600 rtl:text-right" />
          <button type="submit" disabled={!(energy > 0 && energy <= 5000)} className="h-12 border border-ink-200 px-5 text-[15px] font-medium hover:border-ink-900 disabled:opacity-50">{l('Add', 'أضف')}</button>
        </div>
      </form>
      <p className="mt-5 text-[13px] leading-relaxed text-ink-500">{l('Usual values for a usual portion. All of them are estimates.', 'قيم معتادة لحصة معتادة، وكلها تقديرية.')}</p>
    </Sheet>
  );
}
