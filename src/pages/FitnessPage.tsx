import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import HealthCalculators from '../components/HealthCalculators';
import { FITNESS_CHANNELS } from '../data/fitness-channels';
import { AROUND_TRAINING, PROTEIN_FOODS, PROTEIN_KINDS, SWAPS, TOPICS, type ProteinKind } from '../data/nutrition-guide';
import { useTranslation } from '../i18n';

const Section = ({ id, title, note, children }: { id: string; title: string; note?: string; children: ReactNode }) => (
  <section id={id} className="mt-14 scroll-mt-36 md:mt-20">
    <h2 className="text-2xl font-semibold md:text-3xl">{title}</h2>
    {note && <p className="mt-2 max-w-[65ch] text-[16px] leading-relaxed text-ink-600">{note}</p>}
    <div className="mt-5 md:mt-6">{children}</div>
  </section>
);

export default function FitnessPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const i = ar ? 1 : 0;
  const [kind, setKind] = useState<ProteinKind | null>(null);

  useEffect(() => { document.title = l('Nutrition guide | Zaytoun', 'دليل التغذية | زيتون'); });

  const foods = PROTEIN_FOODS.filter((f) => !kind || f.kind === kind)
    .map((f) => ({ ...f, grams: Math.round(3000 / f.protein / 5) * 5, cost: Math.round((30 / f.protein) * f.kcal) }))
    .sort((a, b) => a.cost - b.cost);
  const jump: [id: string, name: string][] = [
    ['protein', l('Protein', 'البروتين')], ['training', l('Around training', 'حول التمرين')], ['questions', l('Questions', 'أسئلة')], ['swaps', l('Swaps', 'بدائل')], ['calculator', l('Calculators', 'الحاسبات')], ['channels', l('Channels', 'قنوات')],
  ];

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-5xl">{l('Nutrition guide', 'دليل التغذية')}</h1>
      <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-600">{l('Short answers for people who train, each with its source.', 'إجابات قصيرة لمن يتمرن، ومع كل إجابة مصدرها.')}</p>

      <Link id="plans" to="/plan" className="mt-6 flex items-center justify-between gap-5 bg-sage-600 p-5 text-white hover:bg-sage-700 md:p-7">
        <span><span className="block text-xl font-semibold md:text-2xl">{l('Get your own numbers', 'اعرف أرقامك أنت')}</span><span className="mt-1 block text-[15px] leading-relaxed">{l('Calories, protein, a week of meals and a training schedule, made for your body.', 'سعراتك وبروتينك وأسبوع من الوجبات وجدول تمارين، محسوبة على جسمك.')}</span></span>
        <ArrowRight className="rtl-flip h-6 w-6 flex-none" />
      </Link>

      <nav aria-label={l('On this page', 'في هذه الصفحة')} className="hide-scrollbar sticky top-14 z-20 -mx-5 mt-6 flex gap-6 overflow-x-auto border-b border-ink-100 bg-cream-50 px-5 sm:mx-0 sm:px-0 md:top-16">
        {jump.map(([id, name]) => <a key={id} href={`#${id}`} className="flex h-12 flex-none items-center whitespace-nowrap text-[15px] font-medium text-ink-600 hover:text-ink-900">{name}</a>)}
      </nav>

      <Section id="protein" title={l('Where to get 30 g of protein', 'من أين تحصل على 30 غ بروتين')} note={l('How much of each food gives you 30 g of protein, and what it costs you in calories. The leanest come first.', 'كم تأكل من كل صنف لتحصل على 30 غ بروتين، وكم تكلفك من السعرات. الأقل سعرات أولًا.')}>
        <div className="hide-scrollbar -mx-5 mb-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={l('Food type', 'نوع الطعام')}>
          {PROTEIN_KINDS.map(([id, name]) => <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(kind === id ? null : id)} className={`h-11 flex-none whitespace-nowrap border px-4 text-[15px] ${kind === id ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{name[i]}</button>)}
        </div>
        <table className="w-full max-w-3xl text-[16px]">
          <thead><tr className="border-b border-ink-200 text-[14px] text-ink-500"><th className="py-2 text-start font-medium">{l('Food', 'الطعام')}</th><th className="px-3 py-2 text-end font-medium">{l('Amount', 'الكمية')}</th><th className="py-2 text-end font-medium">{l('Calories', 'السعرات')}</th></tr></thead>
          <tbody>
            {foods.map((f) => <tr key={f.name[0]} className="border-b border-ink-100"><th scope="row" className="py-3 text-start font-medium">{f.name[i]}</th><td className="whitespace-nowrap px-3 py-3 text-end tabular-nums">{f.grams} {l('g', 'غ')}</td><td className="py-3 text-end tabular-nums text-ink-600">{f.cost}</td></tr>)}
          </tbody>
        </table>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
          <Link to="/recipes?goal=protein" className="btn-outline">{l('High protein recipes', 'وصفات عالية البروتين')}</Link>
          <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-ink-500 underline underline-offset-4">{l('Values: USDA FoodData Central', 'القيم من قاعدة بيانات وزارة الزراعة الأمريكية')}</a>
        </div>
      </Section>

      <Section id="training" title={l('What to eat around training', 'ماذا تأكل حول التمرين')}>
        <ol className="grid gap-px border border-ink-100 bg-ink-100 md:grid-cols-3">
          {AROUND_TRAINING.map((m) => (
            <li key={m.when[0]} className="bg-cream-50 p-5 md:p-6"><h3 className="text-lg font-semibold">{m.when[i]}</h3><p className="mt-2 text-[16px] leading-relaxed text-ink-700">{m.what[i]}</p><p className="mt-2 text-[15px] leading-relaxed text-ink-500">{m.example[i]}</p></li>
          ))}
        </ol>
      </Section>

      <Section id="questions" title={l('Common questions', 'أسئلة شائعة')}>
        <div className="max-w-3xl border-t border-ink-100">
          {TOPICS.map((t) => (
            <details key={t.id} className="group border-b border-ink-100">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold [&::-webkit-details-marker]:hidden">{t.q[i]}<ChevronDown className="h-5 w-5 flex-none text-ink-500 transition-transform group-open:rotate-180" /></summary>
              <p className="max-w-[65ch] text-[16px] leading-relaxed text-ink-700">{t.a[i]}</p>
              <a href={t.source[0]} target="_blank" rel="noopener noreferrer" className="mb-3 mt-1 inline-flex min-h-11 items-center gap-1.5 text-[14px] text-sage-600 underline underline-offset-4">{t.source[ar ? 2 : 1]}<ExternalLink className="h-3.5 w-3.5" /></a>
            </details>
          ))}
        </div>
      </Section>

      <Section id="swaps" title={l('Small swaps that add up', 'بدائل صغيرة تصنع فرقًا')}>
        <ul className="grid gap-x-10 md:grid-cols-2">
          {SWAPS.map((s) => <li key={s.use[0]} className="border-t border-ink-100 py-4"><p className="text-[15px] text-ink-500">{l('Instead of', 'بدل')} {ar ? s.instead[1] : s.instead[0].toLowerCase()}</p><p className="mt-0.5 text-[17px] font-semibold">{s.use[i]}</p><p className="mt-1 text-[15px] leading-relaxed text-ink-600">{s.why[i]}</p></li>)}
        </ul>
      </Section>

      <Section id="calculator" title={l('Quick calculators', 'حاسبات سريعة')} note={l('For a single number. For a full plan, use My plan.', 'لرقم واحد سريع. أما الخطة الكاملة فتجدها في خطتي.')}><HealthCalculators /></Section>

      <Section id="channels" title={l('Channels worth following', 'قنوات تستحق المتابعة')}>
        <ul className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
          {FITNESS_CHANNELS.map((c) => (
            <li key={c.id} className="border-t border-ink-100"><a href={c.url} target="_blank" rel="noopener noreferrer" className="group block py-4"><span className="flex items-center justify-between gap-3 text-[17px] font-semibold group-hover:text-sage-600"><bdi>{c.name}</bdi><ExternalLink className="h-4 w-4 flex-none text-ink-400" /></span><span className="mt-1 block text-[15px] leading-relaxed text-ink-600">{(ar && c.blurbAr) || c.blurb}</span></a></li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
