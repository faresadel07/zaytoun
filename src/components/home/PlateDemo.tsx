import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { useTranslation } from '../../i18n';

/** What /scan really answered for this photo on 30/12/2026. */
const READ: [en: string, ar: string, grams: number, kcal: number][] = [['Spiced rice', 'أرز متبل', 300, 450], ['Fried chicken', 'دجاج مقلي', 150, 377]];
const PROTEIN = 42;

export default function PlateDemo() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  return (
    <section className="container-wide mt-12 md:mt-20">
      <div className="grid border border-ink-100 md:grid-cols-2">
        <Link to="/scan" aria-hidden tabIndex={-1} className="group block aspect-[4/3] overflow-hidden bg-cream-200 md:aspect-auto">
          <img src="/arab-fit/chicken-rice.webp" alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        </Link>
        <div className="p-5 md:p-10">
          <h2 className="text-2xl font-semibold leading-tight md:text-4xl">{l('A photo tells you what is in your meal', 'صورة واحدة تكفي لتعرف ما في وجبتك')}</h2>
          <p className="mt-2 text-[16px] leading-relaxed text-ink-600">{l('Photograph it, or write what you ate the way you say it. It knows Arab dishes too.', 'صوّرها، أو اكتب ما أكلته بكلامك العادي. ويعرف أكلنا العربي أيضًا.')}</p>
          <p className="mt-6 text-[2.75rem] font-semibold leading-none tabular-nums">{READ.reduce((n, r) => n + r[3], 0)}<span className="ms-2 text-[16px] font-normal text-ink-500">{l(`kcal, estimated, ${PROTEIN} g protein`, `سعرة تقريبًا، ${PROTEIN} غ بروتين`)}</span></p>
          <ul className="mt-4 border-t border-ink-100">
            {READ.map(([en, arName, grams, kcal]) => (
              <li key={en} className="flex items-baseline justify-between gap-4 border-b border-ink-100 py-3 text-[16px]"><span className="font-medium">{l(en, arName)}<span className="ms-2 text-[14px] font-normal tabular-nums text-ink-500">{l(`${grams} g`, `${grams} غ`)}</span></span><span className="tabular-nums text-ink-600">{l(`${kcal} kcal`, `${kcal} سعرة`)}</span></li>
            ))}
          </ul>
          <Link to="/scan" className="btn-primary mt-6 w-full md:w-auto"><Camera aria-hidden className="h-5 w-5" />{l('Try it with your meal', 'جرّبها على وجبتك')}</Link>
        </div>
      </div>
    </section>
  );
}
