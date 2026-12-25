import { targetsOf, type CoachState } from '../store';
import { noticeText, useL } from './helpers';

const SOURCES: [url: string, en: string, ar: string][] = [
  ['https://pubmed.ncbi.nlm.nih.gov/28642676/', 'Protein: International Society of Sports Nutrition, 2017', 'البروتين: الجمعية الدولية للتغذية الرياضية، 2017'],
  ['https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/', 'Protein for muscle: Morton and colleagues, 49 studies, 2018', 'البروتين والعضل: مورتون وزملاؤه، 49 دراسة، 2018'],
  ['https://acsm.org/resistance-training-guidelines-update-2026/', 'Training volume and load: American College of Sports Medicine, 2026', 'حجم التمرين والأوزان: الكلية الأمريكية للطب الرياضي، 2026'],
  ['https://fdc.nal.usda.gov/', 'Food values: USDA FoodData Central', 'قيم الأغذية: قاعدة بيانات وزارة الزراعة الأمريكية'],
];

const BULK_SOURCES: typeof SOURCES = [
  ['https://www.mdpi.com/2075-4663/7/7/154', 'Bulking: surplus, protein and fat, Iraki and colleagues, 2019', 'التضخيم: زيادة السعرات والبروتين والدهون، عراقي وزملاؤه، 2019'],
  ['https://link.springer.com/article/10.1186/s40798-023-00651-y', 'Small and large surpluses compared: Helms and colleagues, 2023', 'مقارنة الزيادة الصغيرة بالكبيرة: هيلمز وزملاؤه، 2023'],
  ['https://www.frontiersin.org/articles/10.3389/fnut.2019.00131/full', 'How large a surplus muscle needs: Slater and colleagues, 2019', 'كم زيادة يحتاج العضل: سليتر وزملاؤه، 2019'],
  ['https://pubmed.ncbi.nlm.nih.gov/23679146/', 'Eating more in elite athletes: Garthe and colleagues, 2013', 'زيادة الأكل عند الرياضيين: غارثه وزملاؤها، 2013'],
];

export default function Science({ s }: { s: CoachState }) {
  const { ar, l } = useL();
  const t = targetsOf(s);
  const p = s.profile;
  const perKg = (t.average.protein / p.weightKg).toFixed(1);
  const gainPct = ((t.weeklyChangeKg / p.weightKg) * 100).toFixed(2);
  const rows: [string, string, string][] = [
    [l('Resting energy', 'استهلاك الراحة'), `${t.bmr}`, p.bodyFat ? l('Katch-McArdle formula, from your lean mass', 'معادلة كاتش ماكاردل من كتلتك الخالية من الدهون') : l('Mifflin-St Jeor formula, from sex, age, height and weight', 'معادلة ميفلين سان جيور من الجنس والعمر والطول والوزن')],
    [l('Daily burn', 'الاستهلاك اليومي'), `${t.tdee}`, s.tdee ? l('Measured from your weigh-ins', 'مقيس من قراءات وزنك') : l('Rest plus daily life, plus your training counted separately', 'الراحة مع حركة يومك، والتمرين محسوب وحده')],
    [l('Your intake', 'سعراتك'), `${t.average.kcal}`, l(`Weekly average. Expected change: ${t.weeklyChangeKg} kg a week`, `متوسط الأسبوع. التغيّر المتوقع: ${Math.abs(t.weeklyChangeKg)} كغ أسبوعيًا${t.weeklyChangeKg < 0 ? ' نزولًا' : t.weeklyChangeKg > 0 ? ' صعودًا' : ''}`)],
    ...(t.goal === 'gain' ? [[l('Above your burn', 'الزيادة فوق استهلاكك'), `${t.average.kcal - t.tdee}`, l(`${Math.round((t.average.kcal / t.tdee - 1) * 100)}% more, or ${gainPct}% of your weight a week. Studies advise 0.25 to 0.5%`, `أكثر بنسبة ${Math.round((t.average.kcal / t.tdee - 1) * 100)}%، أي ${gainPct}% من وزنك أسبوعيًا. تنصح الدراسات بين 0.25 و0.5%`)] as [string, string, string]] : []),
    [l('Protein', 'البروتين'), `${t.average.protein} ${l('g', 'غ')}`, l(`${perKg} g per kg of body weight`, `${perKg} غ لكل كيلوغرام من وزنك`)],
    [l('Fibre and water', 'الألياف والماء'), `${t.fibre} ${l('g', 'غ')}`, l(`and ${t.waterL} litres of water a day`, `و${t.waterL} لتر ماء يوميًا`)],
  ];
  return (
    <details className="mt-12 border-t border-ink-100 pt-6">
      <summary className="cursor-pointer text-lg font-semibold text-ink-900">{l('How we got your numbers', 'كيف حسبنا أرقامك')}</summary>
      {t.notices.length > 0 && <div className="mt-4 border-s-2 border-terracotta-500 ps-4 text-[15px] leading-relaxed text-ink-700">{t.notices.map((n) => <p key={n}>{noticeText(n, l)}</p>)}</div>}
      <dl className="mt-5 grid gap-x-10 md:grid-cols-2">
        {rows.map(([k, v, why]) => (
          <div key={k} className="border-b border-ink-100 py-4">
            <div className="flex justify-between gap-4"><dt className="text-[15px] font-medium">{k}</dt><dd className="text-[17px] font-semibold tabular-nums">{v}</dd></div>
            <dd className="mt-1 text-[14px] leading-relaxed text-ink-500">{why}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 space-y-2 text-[14px]">{[...SOURCES, ...(t.goal === 'gain' ? BULK_SOURCES : [])].map(([u, en, a]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="text-sage-600 underline underline-offset-4">{ar ? a : en}</a></li>)}</ul>
      <p className="mt-5 max-w-3xl text-[14px] leading-relaxed text-ink-500">{l('These are estimates for healthy adults, not medical advice. If you are pregnant, or have diabetes, kidney disease or an eating disorder, follow your doctor and not this plan.', 'هذه تقديرات للبالغين الأصحاء وليست نصيحة طبية. إن كنتِ حاملًا، أو كان لديك سكري أو مرض كلى أو اضطراب أكل، فاتبع طبيبك وليس هذه الخطة.')}</p>
    </details>
  );
}
