import { lazy, Suspense, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ImageUp, Minus, Plus, X } from 'lucide-react';
import type { PlateFood } from '../../shared/plate';
import { readPlate, shrink, total, type Failure } from '../scan/photo';
import { useTranslation } from '../i18n';

const AddToDay = lazy(() => import('../scan/AddToDay'));
const hasPlan = () => { try { return localStorage.getItem('zaytoun:coach:v1') !== null; } catch { return false; } };

const FAILED: Record<Failure, [en: string, ar: string]> = {
  bad_photo: ['We could not open this photo. Try another one.', 'لم نستطع فتح هذه الصورة. جرّب غيرها.'],
  too_many: ['You sent many photos in a short time. Try again in a few minutes.', 'أرسلت صورًا كثيرة في وقت قصير. حاول بعد دقائق.'],
  full: ['Today\'s free photos are used up. They start again tomorrow.', 'انتهت صور اليوم المجانية. تعود غدًا.'],
  unavailable: ['We could not read the photo right now. Try again in a moment.', 'لم نستطع قراءة الصورة الآن. حاول بعد قليل.'],
  offline: ['You are offline. Connect and try again.', 'لا يوجد اتصال بالإنترنت. اتصل ثم حاول.'],
};
const OIL: PlateFood = { en: 'Oil, one tablespoon', ar: 'زيت، ملعقة كبيرة', grams: 14, per100: [884, 0, 0, 100], from: 'table' };
const MOST = 3000;

type Row = PlateFood & { key: number };

export default function ScanPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [picture, setPicture] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Failure | null>(null);
  const [foods, setFoods] = useState<Row[] | null>(null);
  const [part, setPart] = useState(1);
  const [mine] = useState(hasPlan);
  const job = useRef<AbortController | null>(null);
  const next = useRef(0);
  useEffect(() => { document.title = l('Count a plate from a photo | Zaytoun', 'صوّر طبقك | زيتون'); });
  useEffect(() => () => job.current?.abort(), []);
  useEffect(() => () => { if (picture) URL.revokeObjectURL(picture); }, [picture]);

  const row = (f: PlateFood): Row => ({ ...f, key: next.current++ });
  async function read(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    // The same photo can then be picked again.
    e.target.value = '';
    if (!file) return;
    job.current?.abort();
    const mineNow = new AbortController();
    job.current = mineNow;
    setBusy(true); setError(null); setFoods(null); setPicture(null); setPart(1);
    let small: Blob;
    try { small = await shrink(file); } catch { if (!mineNow.signal.aborted) { setBusy(false); setError('bad_photo'); } return; }
    if (mineNow.signal.aborted) return;
    setPicture(URL.createObjectURL(small));
    const answer = await readPlate(small, mineNow.signal);
    if (mineNow.signal.aborted) return;
    setBusy(false);
    if ('error' in answer) setError(answer.error); else setFoods(answer.foods.map(row));
  }

  const grams = (key: number, g: number) => setFoods((list) => list && list.map((f) => (f.key === key ? { ...f, grams: Math.min(MOST, Math.max(0, g)) } : f)));
  const drop = (key: number) => setFoods((list) => list && list.filter((f) => f.key !== key));
  const sum = total(foods ?? [], part);
  const square = 'grid h-11 w-11 flex-none place-items-center text-ink-700 hover:bg-cream-100';

  const pickers = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className={`btn-primary hidden cursor-pointer focus-within:ring-2 focus-within:ring-ink-900 focus-within:ring-offset-2 [@media(pointer:coarse)]:inline-flex ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        <Camera aria-hidden className="h-5 w-5" />{l('Take a photo', 'التقط صورة')}
        <input type="file" accept="image/*" capture="environment" disabled={busy} onChange={(e) => void read(e)} className="sr-only" />
      </label>
      <label className={`btn-outline cursor-pointer focus-within:border-sage-600 focus-within:ring-2 focus-within:ring-sage-600 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
        <ImageUp aria-hidden className="h-5 w-5" />{l('Choose a photo', 'اختر صورة')}
        <input type="file" accept="image/*" disabled={busy} onChange={(e) => void read(e)} className="sr-only" />
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-5 pb-20 pt-6 md:pt-12">
      <h1 className="text-[1.9rem] font-semibold leading-tight md:text-5xl">{l('What is on your plate?', 'ماذا في طبقك؟')}</h1>
      <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed text-ink-600">{l('Photograph your meal, and see its calories and protein.', 'صوّر أكلك، وشاهد سعراته وبروتينه.')}</p>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div>
          {picture && (
            <div className="relative mb-4 overflow-hidden bg-cream-200">
              <img src={picture} alt={l('Your photo', 'صورتك')} className={`max-h-[52svh] w-full object-cover transition-opacity duration-300 ${busy ? 'opacity-60' : ''}`} />
            </div>
          )}
          {pickers}
          {!foods && !busy && (
            <ul className="mt-6 space-y-2 text-[15px] leading-relaxed text-ink-600">
              <li>{l('Take it from above at an angle, with the whole plate showing.', 'صوّر من أعلى بزاوية مائلة، والطبق كامل في الصورة.')}</li>
              <li>{l('A spoon or a hand beside the plate makes the amounts closer.', 'ملعقة أو يد بجانب الطبق تجعل تقدير الكمية أقرب.')}</li>
              <li>{l('We do not keep your photo.', 'لا نحتفظ بصورتك.')} <Link to="/privacy" className="underline underline-offset-4">{l('Privacy', 'الخصوصية')}</Link></li>
            </ul>
          )}
        </div>

        <div aria-live="polite" aria-busy={busy}>
          {busy && (
            <div>
              <p className="text-[17px] font-medium">{l('Reading your plate', 'نقرأ طبقك')}</p>
              <div aria-hidden className="mt-4 animate-pulse space-y-3 motion-reduce:animate-none">{[0, 1, 2].map((i) => <div key={i} className="h-16 bg-cream-200" />)}</div>
            </div>
          )}
          {error && <p role="alert" className="border-s-2 border-terracotta-500 ps-4 text-[17px] leading-relaxed text-ink-900">{l(...FAILED[error])}</p>}
          {foods && foods.length === 0 && <p className="border-s-2 border-terracotta-500 ps-4 text-[17px] leading-relaxed">{l('No food left here. Try a closer photo.', 'لا يوجد أكل هنا. جرّب صورة أقرب.')}</p>}
          {foods && foods.length > 0 && (
            <div className="step-on">
              <p className="text-[3.25rem] font-semibold leading-none tabular-nums">{Math.round(sum[0])}<span className="ms-2 text-lg font-normal text-ink-500">{l('kcal, estimated', 'سعرة تقريبًا')}</span></p>
              <dl className="mt-5 grid grid-cols-3 gap-px border border-ink-100 bg-ink-100">
                {([[sum[1], l('g protein', 'غ بروتين')], [sum[2], l('g carbs', 'غ كربوهيدرات')], [sum[3], l('g fat', 'غ دهون')]] as const).map(([n, name]) => (
                  <div key={name} className="flex flex-col-reverse bg-cream-50 px-3 py-3"><dt className="text-[13px] text-ink-500">{name}</dt><dd className="text-2xl font-semibold tabular-nums">{Math.round(n)}</dd></div>
                ))}
              </dl>
              <h2 id="part" className="mt-7 text-lg font-semibold">{l('How much of it did you eat?', 'كم أكلت منه؟')}</h2>
              <div role="radiogroup" aria-labelledby="part" className="mt-3 grid grid-cols-4 border border-ink-200">
                {([[1, l('All', 'كله')], [0.5, l('Half', 'نصفه')], [1 / 3, l('A third', 'ثلثه')], [0.25, l('A quarter', 'ربعه')]] as const).map(([v, name]) => (
                  <button key={name} type="button" role="radio" aria-checked={part === v} onClick={() => setPart(v)} className={`h-11 border-e border-ink-200 text-[15px] last:border-e-0 ${part === v ? 'bg-sage-600 font-semibold text-white' : 'text-ink-700 hover:bg-cream-100'}`}>{name}</button>
                ))}
              </div>
              <h2 className="mt-7 text-lg font-semibold">{l('Correct the amounts', 'صحّح الكميات')}</h2>
              <ul className="mt-2 border-t border-ink-100">
                {foods.map((f) => {
                  const name = ar ? f.ar : f.en;
                  const step = f.grams >= 100 ? 20 : 10;
                  return (
                    <li key={f.key} className="border-b border-ink-100 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0"><span className="block text-[17px] font-medium leading-snug">{name}</span><span className="text-[14px] tabular-nums text-ink-500">{l(`${Math.round((f.per100[0] * f.grams) / 100)} kcal, ${Math.round((f.per100[1] * f.grams) / 100)} g protein`, `${Math.round((f.per100[0] * f.grams) / 100)} سعرة، ${Math.round((f.per100[1] * f.grams) / 100)} غ بروتين`)}</span></span>
                        <button type="button" onClick={() => drop(f.key)} aria-label={l(`Remove ${name}`, `احذف ${name}`)} className={`${square} -me-3`}><X className="h-5 w-5" /></button>
                      </div>
                      <div className="mt-2 inline-flex items-center border border-ink-200 focus-within:border-sage-600">
                        <button type="button" onClick={() => grams(f.key, f.grams - step)} disabled={f.grams <= 0} aria-label={l(`Less ${name}`, `أنقص ${name}`)} className={`${square} disabled:opacity-40`}><Minus className="h-4 w-4" /></button>
                        <input inputMode="numeric" dir="ltr" value={f.grams} aria-label={l(`Grams of ${name}`, `غرامات ${name}`)} onChange={(e) => grams(f.key, Number(e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '').slice(0, 4)))} className="h-11 w-14 bg-transparent text-center text-[16px] tabular-nums outline-none" />
                        <span className="pe-1 text-[14px] text-ink-500">{l('g', 'غ')}</span>
                        <button type="button" onClick={() => grams(f.key, f.grams + step)} disabled={f.grams >= MOST} aria-label={l(`More ${name}`, `زد ${name}`)} className={`${square} disabled:opacity-40`}><Plus className="h-4 w-4" /></button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <button type="button" onClick={() => setFoods([...foods, row(OIL)])} className="mt-1 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-sage-600 hover:text-sage-700"><Plus aria-hidden className="h-4 w-4" />{l('Cooked with oil? Add a tablespoon', 'مطبوخ بزيت أو سمن؟ أضف ملعقة')}</button>
              <div className="mt-6">
                {mine ? <Suspense fallback={<div className="h-12 bg-cream-200" />}><AddToDay foods={foods} part={part} /></Suspense>
                  : <Link to="/plan" className="btn-primary w-full">{l('Make a plan that counts it', 'اصنع خطة تحسبه لك')}</Link>}
              </div>
              <p className="mt-5 text-[14px] leading-relaxed text-ink-500">{l('An estimate. A photo does not show the oil and sugar inside, so the real number is often a quarter higher or lower. Check the ingredients yourself if you have an allergy.', 'هذا تقدير. الصورة لا تُظهر الزيت والسكر داخل الأكل، فقد يزيد الرقم الحقيقي أو ينقص نحو الربع، وأحيانًا أكثر. وإن كانت عندك حساسية فتأكد من المكونات بنفسك.')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
