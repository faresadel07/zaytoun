import { targetsOf, type CoachState } from '../store';
import { noticeText, useL } from './helpers';

const SOURCES: [url: string, en: string, ar: string][] = [
  ['https://pubmed.ncbi.nlm.nih.gov/28642676/', 'Protein: International Society of Sports Nutrition, 2017', 'البروتين: الجمعية الدولية للتغذية الرياضية، 2017'],
  ['https://acsm.org/resistance-training-guidelines-update-2026/', 'Training volume and load: American College of Sports Medicine, 2026', 'حجم التمرين والأوزان: الكلية الأمريكية للطب الرياضي، 2026'],
  ['https://fdc.nal.usda.gov/', 'Food values: USDA FoodData Central', 'قيم الأغذية: قاعدة بيانات وزارة الزراعة الأمريكية'],
];

export default function Science({ s }: { s: CoachState }) {
  const { ar, l } = useL();
  const t = targetsOf(s);
  const p = s.profile;
  const perKg = (t.average.protein / p.weightKg).toFixed(1);
  const rows: [string, string, string][] = [
    [l('Resting energy', 'استهلاك الراحة'), `${t.bmr}`, p.bodyFat ? l('Katch-McArdle formula, from your lean mass', 'معادلة كاتش ماكاردل من كتلتك الخالية من الدهون') : l('Mifflin-St Jeor formula, from sex, age, height and weight', 'معادلة ميفلين سان جيور من الجنس والعمر والطول والوزن')],
    [l('Daily burn', 'الاستهلاك اليومي'), `${t.tdee}`, s.tdee ? l('Measured from your weigh-ins', 'مقيس من قراءات وزنك') : l('Rest plus daily life, plus your training counted separately', 'الراحة مع حركة يومك، والتمرين محسوب وحده')],
    [l('Your intake', 'سعراتك'), `${t.average.kcal}`, l(`Weekly average. Expected change: ${t.weeklyChangeKg} kg a week`, `متوسط الأسبوع. التغيّر المتوقع: ${Math.abs(t.weeklyChangeKg)} كغ أسبوعيًا${t.weeklyChangeKg < 0 ? ' نزولًا' : t.weeklyChangeKg > 0 ? ' صعودًا' : ''}`)],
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
      <ul className="mt-6 space-y-2 text-[14px]">{SOURCES.map(([u, en, a]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="text-sage-600 underline underline-offset-4">{ar ? a : en}</a></li>)}</ul>
      <p className="mt-5 max-w-3xl text-[14px] leading-relaxed text-ink-500">{l('These are estimates for healthy adults, not medical advice. If you are pregnant, or have diabetes, kidney disease or an eating disorder, follow your doctor and not this plan.', 'هذه تقديرات للبالغين الأصحاء وليست نصيحة طبية. إن كنتِ حاملًا، أو كان لديك سكري أو مرض كلى أو اضطراب أكل، فاتبع طبيبك وليس هذه الخطة.')}</p>
    </details>
  );
}
