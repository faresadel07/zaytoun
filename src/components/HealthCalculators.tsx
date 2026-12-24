import { useState, type ReactNode } from 'react';
import { useTranslation } from '../i18n';
import { bmi, bodyFatUsNavy, compareSplits, idealWeight, oneRepMax, platesNeeded, waterIntake, RM_PERCENTAGES } from '../lib/health-calculators';

type Field = 'weight' | 'height' | 'neck' | 'waist' | 'hip' | 'lift' | 'reps' | 'target' | 'bar' | 'minutes' | 'tdee';
type Tool = '1rm' | 'plates' | 'bmi' | 'bodyfat' | 'ideal' | 'water' | 'splits';

const FIELDS: Record<Field, [en: string, ar: string, min: number, max: number]> = {
  weight: ['Your weight (kg)', 'وزنك (كغ)', 30, 300], height: ['Your height (cm)', 'طولك (سم)', 120, 230],
  neck: ['Neck (cm)', 'محيط الرقبة (سم)', 20, 70], waist: ['Waist (cm)', 'محيط الخصر (سم)', 40, 200], hip: ['Hips (cm)', 'محيط الورك (سم)', 50, 200],
  lift: ['Weight lifted (kg)', 'الوزن الذي رفعته (كغ)', 1, 500], reps: ['Reps', 'عدد التكرارات', 1, 15],
  target: ['Total weight (kg)', 'الوزن الكلي (كغ)', 1, 500], bar: ['Bar (kg)', 'وزن البار (كغ)', 5, 25],
  minutes: ['Training a day (minutes)', 'التمرين في اليوم (دقيقة)', 0, 300], tdee: ['Calories a day', 'السعرات في اليوم', 1000, 6000],
};
const TOOLS: [id: Tool, en: string, ar: string, fields: Field[], sexed?: boolean][] = [
  ['1rm', 'One rep max', 'أقصى وزن لمرة واحدة', ['lift', 'reps']], ['plates', 'Plates on the bar', 'أقراص البار', ['target', 'bar']],
  ['bmi', 'Body mass index', 'مؤشر كتلة الجسم', ['weight', 'height']], ['bodyfat', 'Body fat', 'نسبة الدهون', ['height', 'weight', 'neck', 'waist', 'hip'], true],
  ['ideal', 'Reference weight', 'الوزن المرجعي', ['height'], true], ['water', 'Water', 'الماء', ['weight', 'minutes']], ['splits', 'Macro splits', 'تقسيم السعرات', ['tdee', 'weight']],
];
const BMI_NAMES: Record<string, [string, string]> = {
  underweight: ['Under the healthy range', 'أقل من النطاق الصحي'], healthy: ['Within the healthy range', 'ضمن النطاق الصحي'], overweight: ['Above the healthy range', 'أعلى من النطاق الصحي'],
  'obese-1': ['Obesity, class 1', 'سمنة من الدرجة الأولى'], 'obese-2': ['Obesity, class 2', 'سمنة من الدرجة الثانية'], 'obese-3': ['Obesity, class 3', 'سمنة من الدرجة الثالثة'],
};
const SPLITS: Record<string, [string, string]> = { Standard: ['Balanced', 'متوازن'], 'High protein': ['High protein', 'بروتين عالٍ'], Keto: ['Very low carb', 'كربوهيدرات قليلة جدًا'] };

const Big = ({ children, note }: { children: ReactNode; note?: ReactNode }) => (
  <><p className="text-5xl font-semibold tabular-nums leading-tight">{children}</p>{note && <p className="mt-2 text-[16px] leading-relaxed text-ink-600">{note}</p>}</>
);
const Rows = ({ items }: { items: [string, string][] }) => (
  <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">{items.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-t border-ink-100 py-2.5 text-[15px]"><dt className="text-ink-600">{k}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>)}</dl>
);

export default function HealthCalculators() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [tool, setTool] = useState<Tool>('1rm');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  // Shared between the tools, so nobody types their weight twice.
  const [values, setValues] = useState<Partial<Record<Field, string>>>({ bar: '20', minutes: '60' });
  const [, , , all, sexed] = TOOLS.find((t) => t[0] === tool)!;
  const fields = all.filter((f) => f !== 'hip' || sex === 'female');
  const n = (f: Field) => Number(values[f]);
  const ready = fields.every((f) => values[f]?.trim() && n(f) >= FIELDS[f][2] && n(f) <= FIELDS[f][3]);
  const kg = l('kg', 'كغ');
  const g = l('g', 'غ');

  const result = (): ReactNode => {
    if (tool === '1rm') {
      const r = oneRepMax(n('lift'), n('reps'));
      return r && <><Big note={l('Average of four formulas. Most accurate under 10 reps.', 'متوسط أربع معادلات، وأدق ما يكون تحت 10 تكرارات.')}>{r.averageKg} {kg}</Big>
        <Rows items={RM_PERCENTAGES.filter((p) => p.reps >= 2 && p.reps <= 15).map((p) => [l(`${p.reps} reps`, `${p.reps} ${p.reps > 10 ? 'تكرارًا' : 'تكرارات'}`), `${Math.round((r.averageKg * p.pct) / 2.5) * 2.5} ${kg}`])} /></>;
    }
    if (tool === 'plates') {
      const r = platesNeeded(n('target'), n('bar'));
      if (n('target') < n('bar')) return <p className="text-[16px]">{l('The total is lighter than the bar.', 'الوزن الكلي أخف من البار نفسه.')}</p>;
      return <><p className="text-[15px] text-ink-600">{l('On each side', 'على كل جانب')}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{r.plates.length ? r.plates.join(' + ') : l('Nothing, just the bar', 'لا شيء، البار وحده')}</p>
        {!r.exact && <p className="mt-2 text-[15px] text-ink-600">{l(`${r.remainingKg} kg short on each side.`, `ينقص ${r.remainingKg} كغ على كل جانب.`)}</p>}</>;
    }
    if (tool === 'bmi') {
      const r = bmi(n('weight'), n('height'));
      return r && <><Big note={BMI_NAMES[r.category][ar ? 1 : 0]}>{r.value}</Big><Rows items={[[l('Healthy weight for your height', 'الوزن الصحي لطولك'), l(`${r.healthyMinKg} to ${r.healthyMaxKg} kg`, `${r.healthyMinKg} إلى ${r.healthyMaxKg} كغ`)]]} />
        <p className="mt-3 text-[14px] leading-relaxed text-ink-500">{l('It does not tell muscle from fat, so it reads high for muscular people.', 'لا يفرق بين العضل والدهون، فيظهر أعلى عند أصحاب العضلات.')}</p></>;
    }
    if (tool === 'bodyfat') {
      if (n('waist') <= n('neck')) return <p className="text-[16px]">{l('The waist must be larger than the neck. Check the measurements.', 'يجب أن يكون الخصر أكبر من الرقبة، راجع القياسات.')}</p>;
      const r = bodyFatUsNavy(sex, n('weight'), n('height'), n('neck'), n('waist'), n('hip'));
      return r && <><Big note={l('US Navy tape method. Expect an error of 3 to 4 points.', 'طريقة شريط القياس للبحرية الأمريكية، وهامش خطئها 3 إلى 4 نقاط.')}>{r.percent}%</Big><Rows items={[[l('Fat', 'الدهون'), `${r.fatMassKg} ${kg}`], [l('Everything else', 'باقي الجسم'), `${r.leanMassKg} ${kg}`]]} /></>;
    }
    if (tool === 'ideal') {
      const r = idealWeight(sex, n('height'));
      return r && <><Big note={l('Average of four medical formulas. A reference, not a goal.', 'متوسط أربع معادلات طبية. هو مرجع وليس هدفًا.')}>{r.averageKg} {kg}</Big><Rows items={[['Devine', `${r.devine} ${kg}`], ['Robinson', `${r.robinson} ${kg}`], ['Miller', `${r.miller} ${kg}`], ['Hamwi', `${r.hamwi} ${kg}`]]} /></>;
    }
    if (tool === 'water') {
      const r = waterIntake(n('weight'), n('minutes'));
      return r && <Big note={l(`About ${r.cups} cups. Drink more in hot weather.`, `نحو ${r.cups} كوبًا، وزد في الحر.`)}>{r.litres} {l('litres', 'لتر')}</Big>;
    }
    return <div className="space-y-6">{compareSplits(n('tdee'), n('weight'))?.map((s) => (
      <div key={s.name}><h3 className="text-[17px] font-semibold">{SPLITS[s.name][ar ? 1 : 0]}</h3><p className="mt-1 text-[16px] tabular-nums text-ink-600">{l(`${s.protein} g protein, ${s.carbs} g carbs, ${s.fat} g fat`, `${s.protein} ${g} بروتين، ${s.carbs} ${g} كربوهيدرات، ${s.fat} ${g} دهون`)}</p></div>
    ))}</div>;
  };

  return (
    <div>
      <div className="hide-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {TOOLS.map(([id, en, arName]) => <button key={id} type="button" aria-pressed={id === tool} onClick={() => setTool(id)} className={`h-11 flex-none whitespace-nowrap border px-4 text-[15px] ${id === tool ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{l(en, arName)}</button>)}
      </div>
      <div className="grid border border-ink-100 md:grid-cols-2">
        <div className="space-y-4 p-5 md:p-7">
          {sexed && (
            <div className="grid grid-cols-2 gap-2">
              {(['male', 'female'] as const).map((v) => <button key={v} type="button" aria-pressed={sex === v} onClick={() => setSex(v)} className={`h-12 border text-[15px] ${sex === v ? 'border-sage-600 bg-sage-50 font-medium ring-1 ring-sage-600' : 'border-ink-200'}`}>{v === 'male' ? l('Man', 'ذكر') : l('Woman', 'أنثى')}</button>)}
            </div>
          )}
          {fields.map((f) => {
            const bad = !!values[f]?.trim() && (n(f) < FIELDS[f][2] || n(f) > FIELDS[f][3]);
            return (
              <label key={f} className="block text-[15px] font-medium">
                {FIELDS[f][ar ? 1 : 0]}
                <input type="number" inputMode="decimal" min={FIELDS[f][2]} max={FIELDS[f][3]} value={values[f] ?? ''} aria-invalid={bad} onChange={(e) => setValues((v) => ({ ...v, [f]: e.target.value }))} className="mt-1.5 h-12 w-full border border-ink-200 bg-cream-50 px-4 text-[17px] tabular-nums focus:border-ink-900 focus:outline-none" />
                {bad && <span className="mt-1 block text-[14px] font-normal text-terracotta-600">{l(`Between ${FIELDS[f][2]} and ${FIELDS[f][3]}`, `بين ${FIELDS[f][2]} و${FIELDS[f][3]}`)}</span>}
              </label>
            );
          })}
        </div>
        <div className="border-t border-ink-100 bg-sage-50 p-5 md:border-s md:border-t-0 md:p-7" aria-live="polite">
          {ready ? result() : <p className="text-[16px] text-ink-600">{l('Fill in the numbers to see the result.', 'اكتب الأرقام لتظهر النتيجة.')}</p>}
        </div>
      </div>
    </div>
  );
}
