import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { LIMITS, createPlan } from '../store';
import { computeTargets } from '../targets';
import { isoDay } from '../progress';
import type { Allergen, Limit, Profile } from '../types';
import { DEFAULT_PROFILE, GOALS, noticeText, useL } from './helpers';
import { Choice, MultiChoice } from './parts';

type NumKey = keyof typeof LIMITS;

export default function Onboarding({ initial, onDone, onCancel }: { initial?: Profile; onDone: () => void; onCancel?: () => void }) {
  const { ar, l } = useL();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(initial ?? DEFAULT_PROFILE);
  const [text, setText] = useState<Record<NumKey, string>>(() => {
    const s = initial;
    return { age: s ? String(s.age) : '', heightCm: s ? String(s.heightCm) : '', weightKg: s ? String(s.weightKg) : '', bodyFat: s?.bodyFat ? String(s.bodyFat) : '' };
  });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((o) => ({ ...o, [k]: v }));

  const errors = (Object.keys(LIMITS) as NumKey[]).filter((k) => {
    if (k === 'bodyFat' && !text.bodyFat.trim()) return false;
    const n = Number(text[k]);
    return !text[k].trim() || !Number.isFinite(n) || n < LIMITS[k][0] || n > LIMITS[k][1];
  });
  const profile = useMemo<Profile>(() => ({
    ...p,
    age: Number(text.age) || p.age, heightCm: Number(text.heightCm) || p.heightCm, weightKg: Number(text.weightKg) || p.weightKg,
    bodyFat: text.bodyFat.trim() ? Number(text.bodyFat) : undefined,
  }), [p, text]);
  const preview = useMemo(() => (errors.length ? null : computeTargets(profile)), [profile, errors.length]);

  const field = (k: NumKey, label: string, unit: string, optional?: boolean) => {
    const bad = tried && errors.includes(k);
    return (
      <div>
        <label htmlFor={`c-${k}`} className="mb-2 block text-[15px] font-semibold text-ink-900">
          {label}{optional && <span className="font-normal text-ink-500"> {l('(optional)', '(اختياري)')}</span>}
        </label>
        <div className={`flex items-center border ${bad ? 'border-terracotta-500' : 'border-ink-200'} focus-within:border-sage-600`}>
          <input
            id={`c-${k}`} inputMode="decimal" dir="ltr" value={text[k]} aria-invalid={bad} aria-describedby={bad ? `e-${k}` : undefined}
            onChange={(e) => {
              // Arabic keyboards type Arabic digits.
              const v = e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٫]/g, '.').replace(/[^\d.]/g, '').slice(0, 5);
              setText((o) => ({ ...o, [k]: v }));
            }}
            className="h-12 w-full min-w-0 bg-transparent px-3.5 text-start text-lg tabular-nums text-ink-900 outline-none rtl:text-right"
          />
          <span className="flex-none px-3 text-[15px] text-ink-500">{unit}</span>
        </div>
        {bad && <p id={`e-${k}`} className="mt-1.5 text-[13px] text-terracotta-600">{l(`Enter a number from ${LIMITS[k][0]} to ${LIMITS[k][1]}.`, `اكتب رقمًا بين ${LIMITS[k][0]} و${LIMITS[k][1]}.`)}</p>}
      </div>
    );
  };

  const steps = [
    {
      title: l('What do you want?', 'ما هدفك؟'),
      body: (
        <>
          <Choice label={l('Goal', 'الهدف')} value={p.goal} onChange={(v) => set('goal', v)} columns="sm:grid-cols-2" options={[
            { value: 'lose', label: GOALS.lose[ar ? 1 : 0], hint: l('Eat less than you burn, keep your muscle', 'سعرات أقل من استهلاكك مع حماية العضل') },
            { value: 'gain', label: GOALS.gain[ar ? 1 : 0], hint: l('A small surplus with rising loads', 'زيادة بسيطة في السعرات وأوزان متصاعدة') },
            { value: 'recomp', label: GOALS.recomp[ar ? 1 : 0], hint: l('A light deficit with high protein', 'عجز خفيف مع بروتين عالٍ') },
            { value: 'maintain', label: GOALS.maintain[ar ? 1 : 0], hint: l('Balanced food and steady training', 'أكل متوازن وتمرين منتظم') },
          ]} />
          {(p.goal === 'lose' || p.goal === 'gain') && (
            <Choice label={l('Pace', 'السرعة')} value={p.pace} onChange={(v) => set('pace', v)} columns="grid-cols-3" options={[
              { value: 'gentle', label: l('Gentle', 'هادئة') }, { value: 'standard', label: l('Balanced', 'متوازنة') }, { value: 'fast', label: l('Faster', 'أسرع') },
            ]} />
          )}
        </>
      ),
    },
    {
      title: l('About you', 'معلوماتك'),
      body: (
        <>
          <Choice label={l('Sex, used in the energy formula', 'الجنس، لأن معادلة السعرات تعتمد عليه')} value={p.sex} onChange={(v) => set('sex', v)} options={[{ value: 'male', label: l('Male', 'ذكر') }, { value: 'female', label: l('Female', 'أنثى') }]} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-5">
            {field('age', l('Age', 'العمر'), l('years', 'سنة'))}
            {field('heightCm', l('Height', 'الطول'), l('cm', 'سم'))}
            {field('weightKg', l('Weight', 'الوزن'), l('kg', 'كغ'))}
            {field('bodyFat', l('Body fat', 'نسبة الدهون'), '%', true)}
          </div>
          <Choice label={l('Your day outside training', 'يومك خارج التمرين')} value={p.lifestyle} onChange={(v) => set('lifestyle', v)} columns="sm:grid-cols-3" options={[
            { value: 'seated', label: l('Mostly sitting', 'أغلبه جلوس'), hint: l('Study or desk work', 'دراسة أو عمل مكتبي') },
            { value: 'mixed', label: l('Some walking', 'بعض الحركة'), hint: l('5 to 10 thousand steps', '5 إلى 10 آلاف خطوة') },
            { value: 'active', label: l('On my feet', 'أغلبه وقوف'), hint: l('Physical work', 'عمل يحتاج مجهودًا') },
          ]} />
        </>
      ),
    },
    {
      title: l('Your training', 'تمرينك'),
      body: (
        <>
          <Choice label={l('Days per week', 'أيام التمرين في الأسبوع')} value={p.trainDays} onChange={(v) => set('trainDays', v)} columns="grid-cols-3 sm:grid-cols-6" options={([0, 2, 3, 4, 5, 6] as const).map((n) => ({ value: n, label: n === 0 ? l('None', 'بدون') : String(n) }))} />
          {p.trainDays > 0 && (
            <>
              <Choice label={l('Where', 'المكان')} value={p.place} onChange={(v) => set('place', v)} columns="sm:grid-cols-3" options={[
                { value: 'gym', label: l('Gym', 'نادٍ رياضي'), hint: l('Bars, cables and machines', 'بارات وكيبل وأجهزة') },
                { value: 'dumbbells', label: l('Dumbbells', 'دمبل في البيت'), hint: l('With a bench or chair', 'مع مقعد أو كرسي') },
                { value: 'home', label: l('No weights', 'بدون أوزان'), hint: l('Bodyweight and a band', 'وزن الجسم وشريط مطاطي') },
              ]} />
              <Choice label={l('Minutes per session', 'مدة التمرين بالدقائق')} value={p.minutes} onChange={(v) => set('minutes', v)} columns="grid-cols-4" options={([30, 45, 60, 75] as const).map((n) => ({ value: n, label: String(n) }))} />
              <Choice label={l('Experience', 'الخبرة')} value={p.level} onChange={(v) => set('level', v)} columns="sm:grid-cols-3" options={[
                { value: 'beginner', label: l('New', 'مبتدئ'), hint: l('Under 6 months', 'أقل من 6 أشهر') },
                { value: 'intermediate', label: l('Intermediate', 'متوسط'), hint: l('6 months to 2 years', '6 أشهر إلى سنتين') },
                { value: 'advanced', label: l('Advanced', 'متقدم'), hint: l('Over 2 years', 'أكثر من سنتين') },
              ]} />
              <MultiChoice<Limit> label={l('Anything that hurts? We leave out risky exercises.', 'هل يؤلمك شيء؟ نستبعد التمارين غير المناسبة.')} value={p.limits} onChange={(v) => set('limits', v)} options={[
                { value: 'knee', label: l('Knee', 'الركبة') }, { value: 'back', label: l('Lower back', 'أسفل الظهر') }, { value: 'shoulder', label: l('Shoulder', 'الكتف') },
              ]} />
            </>
          )}
        </>
      ),
    },
    {
      title: l('Your food', 'أكلك'),
      body: (
        <>
          <Choice label={l('Diet. All recipes in the plan are free of pork and alcohol.', 'نوع الأكل. كل وصفات الخطة خالية من لحم الخنزير والكحول.')} value={p.diet} onChange={(v) => set('diet', v)} columns="grid-cols-3" options={[
            { value: 'all', label: l('Everything', 'كل شيء') }, { value: 'vegetarian', label: l('Vegetarian', 'نباتي') }, { value: 'vegan', label: l('Vegan', 'نباتي صرف') },
          ]} />
          <MultiChoice<Allergen> label={l('Leave out', 'استبعد')} value={p.avoid} onChange={(v) => set('avoid', v)} options={[
            { value: 'dairy', label: l('Dairy', 'الألبان') }, { value: 'gluten', label: l('Gluten', 'الجلوتين') }, { value: 'nuts', label: l('Nuts', 'المكسرات') }, { value: 'egg', label: l('Eggs', 'البيض') }, { value: 'fish', label: l('Fish and seafood', 'السمك والبحريات') },
          ]} />
          <Choice label={l('Meals per day', 'عدد الوجبات')} value={p.mealsPerDay} onChange={(v) => set('mealsPerDay', v)} columns="grid-cols-3" options={([3, 4, 5] as const).map((n) => ({ value: n, label: String(n) }))} />
          <Choice label={l('Cooking time per meal', 'وقت الطبخ للوجبة')} value={p.maxMinutes} onChange={(v) => set('maxMinutes', v)} columns="grid-cols-3" options={[
            { value: 20, label: l('20 min', '20 دقيقة') }, { value: 35, label: l('35 min', '35 دقيقة') }, { value: 0, label: l('Any', 'مفتوح') },
          ]} />
          <Choice label={l('Carbohydrate', 'الكربوهيدرات')} value={p.carbs} onChange={(v) => set('carbs', v)} options={[
            { value: 'balanced', label: l('Balanced', 'متوازنة') }, { value: 'low', label: l('Low', 'منخفضة') },
          ]} />
          <MultiChoice<'batch' | 'ramadan'> label={l('Extras', 'إضافات')} value={[...(p.batch ? ['batch' as const] : []), ...(p.ramadan ? ['ramadan' as const] : [])]}
            onChange={(v) => setP((o) => ({ ...o, batch: v.includes('batch'), ramadan: v.includes('ramadan') }))} options={[
              { value: 'batch', label: l('Cook once, eat twice', 'اطبخ مرة وكُل مرتين') }, { value: 'ramadan', label: l('Ramadan schedule', 'جدول رمضان') },
            ]} />
        </>
      ),
    },
  ];
  const last = step === steps.length - 1;

  function next() {
    if (step === 1 && errors.length) { setTried(true); document.getElementById(`c-${errors[0]}`)?.focus(); return; }
    if (!last) { setStep(step + 1); window.scrollTo({ top: 0 }); return; }
    setBusy(true);
    // Let the button paint its busy state before the planner runs.
    window.setTimeout(() => { createPlan(profile, isoDay()); setBusy(false); onDone(); window.scrollTo({ top: 0 }); }, 40);
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-32 pt-8 md:pt-14">
      <div className="mb-8 grid grid-cols-4 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1} aria-label={l('Step', 'الخطوة')}>
        {steps.map((s, i) => <span key={s.title} className={`h-1 ${i <= step ? 'bg-sage-600' : 'bg-ink-100'}`} />)}
      </div>
      <h1 className="mb-8 text-3xl font-semibold text-ink-900 md:text-4xl">{steps[step].title}</h1>
      <div className="space-y-8">{steps[step].body}</div>

      {preview && step > 0 && (
        <div className="mt-8 border-s-2 border-sage-600 ps-4 text-[15px] leading-relaxed text-ink-700">
          <p className="tabular-nums">{l(`About ${preview.average.kcal} kcal and ${preview.average.protein} g protein a day.`, `نحو ${preview.average.kcal} سعرة و${preview.average.protein} غ بروتين يوميًا.`)}</p>
          {preview.notices.map((n) => <p key={n} className="mt-1 text-ink-600">{noticeText(n, l)}</p>)}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 bg-cream-50 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl gap-3 px-5 py-3">
          {(step > 0 || onCancel) && (
            <button type="button" onClick={() => (step > 0 ? setStep(step - 1) : onCancel?.())} className="h-12 border border-ink-200 px-6 text-[15px] font-medium text-ink-900 hover:border-ink-900">
              {step > 0 ? l('Back', 'رجوع') : l('Cancel', 'إلغاء')}
            </button>
          )}
          <button type="button" onClick={next} disabled={busy} className="flex h-12 flex-1 items-center justify-center gap-2 bg-sage-600 text-[15px] font-semibold text-white hover:bg-sage-700 disabled:opacity-60">
            {busy ? l('Building your plan', 'نجهز خطتك') : last ? l('Build my plan', 'ابنِ خطتي') : l('Next', 'التالي')}
            {!last && <ArrowRight className="rtl-flip h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
