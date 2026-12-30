import { useEffect, useEffectEvent, useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import AccountHint from '../../components/AccountHint';
import Wheel from '../../components/Wheel';
import { UNWANTED, WITHOUT } from '../diet';
import { choicesLeft } from '../meals';
import { LIMITS, createPlan } from '../store';
import { SPLITS, SPLIT_ABOUT, SPLIT_NAME, splitBlock, splitOf, splitWeek } from '../splits';
import { computeTargets, dirtyBlock } from '../targets';
import { isoDay } from '../progress';
import type { Allergen, Budget, Bulk, Limit, Profile, Repeat, Split, Unwanted } from '../types';
import { ALLERGENS, BULKS, DEFAULT_PROFILE, GOALS, noticeText, useL } from './helpers';
import { Choice, MultiChoice, type Option } from './parts';

const NONE = new Set<string>();

/** Full-width answers, one under another. A single answer moves on by itself. */
function Answers<T extends string | number>({ label, options, picked, multi, onPick }: { label: string; options: Option<T>[]; picked: (v: T) => boolean; multi?: boolean; onPick: (v: T) => void }) {
  return (
    <div role={multi ? 'group' : 'radiogroup'} aria-label={label} className="border-y border-ink-100">
      {options.map((o) => {
        const on = picked(o.value);
        return (
          <button key={o.value} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} disabled={o.off} onClick={() => onPick(o.value)}
            className={`flex min-h-[64px] w-full items-center justify-between gap-4 border-b border-ink-100 px-4 py-3 text-start transition-colors duration-150 last:border-b-0 ${on ? 'bg-sage-50' : o.off ? '' : 'hover:bg-cream-100'}`}>
            <span>
              <span className={`block text-[17px] ${o.off ? 'text-ink-500' : 'text-ink-900'} ${on ? 'font-semibold' : 'font-medium'}`}>{o.label}</span>
              {o.hint && <span className="mt-0.5 block text-[14px] leading-snug text-ink-500">{o.hint}</span>}
              {o.more && <span className={`mt-1 block text-[14px] leading-snug ${o.off ? 'text-ink-500' : 'font-medium text-ink-900'}`}>{o.more}</span>}
            </span>
            {!o.off && <span aria-hidden className={`grid h-6 w-6 flex-none place-items-center border transition-colors ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-200'}`}>{on && <Check className="pop h-4 w-4" strokeWidth={3} />}</span>}
          </button>
        );
      })}
    </div>
  );
}

interface Question { id: string; title: string; note?: string; answer: string; body: ReactNode; skip?: boolean; auto?: boolean }

export default function Onboarding({ initial, onDone, onCancel }: { initial?: Profile; onDone: () => void; onCancel?: () => void }) {
  const { ar, l } = useL();
  const k = ar ? 1 : 0;
  const [p, setP] = useState<Profile>(initial ?? DEFAULT_PROFILE);
  // Changing answers opens a list of them; the first time, the questions come one by one.
  const editing = Boolean(initial);
  const [at, setAt] = useState<string | null>(editing ? null : 'goal');
  const [back, setBack] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [fat, setFat] = useState(initial?.bodyFat ? String(initial.bodyFat) : '');
  const [busy, setBusy] = useState(false);
  const [answered, setAnswered] = useState<string | null>(null);
  const set = <K extends keyof Profile>(key: K, v: Profile[K]) => setP((o) => ({ ...o, [key]: v }));

  const t = useMemo(() => computeTargets(p), [p]);
  const few = useMemo(() => choicesLeft(p, NONE) < 4, [p]);
  const trains = p.trainDays > 0;
  const pick = <T extends string | number>(id: keyof Profile, options: Option<T>[], label: string, current: unknown = p[id]) => (
    <Answers label={label} options={options} picked={(v) => seen.includes(id) || editing ? current === v : false} onPick={(v) => {
      setP((o) => ({ ...o, [id]: v }));
      setSeen((x) => [...x, id]);
      setAnswered(id);
    }} />
  );
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const goals: Option<Profile['goal']>[] = [
    { value: 'lose', label: GOALS.lose[k], hint: l('Eat less than you burn, keep your muscle', 'سعرات أقل من استهلاكك مع حماية العضل') },
    { value: 'gain', label: GOALS.gain[k], hint: l('Lean, clean or dirty bulk, you choose which', 'تضخيم صافٍ أو نظيف أو سريع، وتختار نوعه بعد قليل') },
    { value: 'recomp', label: GOALS.recomp[k], hint: l('A light deficit with high protein', 'عجز خفيف مع بروتين عالٍ') },
    { value: 'maintain', label: GOALS.maintain[k], hint: l('Balanced food and steady training', 'أكل متوازن وتمرين منتظم') },
  ];
  const ABOUT_BULK: Record<Bulk, string> = {
    lean: l('Slow gain with the least fat', 'زيادة بطيئة بأقل دهون ممكنة'),
    clean: l('More food and a steady gain, some fat comes with it', 'أكل أكثر وزيادة ثابتة، معها بعض الدهون'),
    dirty: l('Muscle and fat together, as fast as is sensible. Studies find the extra is mostly fat', 'عضل ودهون معًا وبأسرع زيادة معقولة. الدراسات تجد أن الفرق أغلبه دهون'),
  };
  const bulks: Option<Bulk>[] = (['lean', 'clean', 'dirty'] as const).map((value) => {
    const block = value === 'dirty' ? dirtyBlock(p) : null;
    const x = computeTargets({ ...p, goal: 'gain', bulk: value });
    const more = x.average.kcal - x.tdee;
    return {
      value, label: BULKS[value][k], hint: ABOUT_BULK[value], off: block !== null,
      more: block === 'minor' ? l('For adults only', 'للبالغين فقط') : block === 'untrained' ? l('Needs at least 2 training days', 'يحتاج يومي تمرين على الأقل') : block === 'weight' ? l('Does not suit your numbers, extra fat would harm you', 'لا يناسب قياساتك أو عمرك، لأن الدهون الزائدة تضرك')
        : l(`${more} kcal above your burn, about ${x.weeklyChangeKg} kg a week`, `${more} سعرة فوق استهلاكك، نحو ${x.weeklyChangeKg} كغ في الأسبوع`),
    };
  });
  const sexes: Option<Profile['sex']>[] = [{ value: 'male', label: l('Male', 'ذكر') }, { value: 'female', label: l('Female', 'أنثى') }];
  const lives: Option<Profile['lifestyle']>[] = [
    { value: 'seated', label: l('Mostly sitting', 'أغلبه جلوس'), hint: l('Study or desk work', 'دراسة أو عمل مكتبي') },
    { value: 'mixed', label: l('Some walking', 'بعض الحركة'), hint: l('5 to 10 thousand steps', '5 إلى 10 آلاف خطوة') },
    { value: 'active', label: l('On my feet', 'أغلبه وقوف'), hint: l('Physical work', 'عمل يحتاج مجهودًا') },
  ];
  const days: Option<Profile['trainDays']>[] = [
    { value: 3, label: l('3 days', '3 أيام'), hint: l('The best start for most people', 'أفضل بداية لأغلب الناس') }, { value: 4, label: l('4 days', '4 أيام') }, { value: 5, label: l('5 days', '5 أيام') },
    { value: 6, label: l('6 days', '6 أيام') }, { value: 2, label: l('2 days', 'يومان') }, { value: 0, label: l('Food only, no training', 'أكل فقط، بدون تمرين') },
  ];
  const places: Option<Profile['place']>[] = [
    { value: 'gym', label: l('Gym', 'نادٍ رياضي'), hint: l('Bars, cables and machines', 'بارات وكيبل وأجهزة') },
    { value: 'dumbbells', label: l('Dumbbells at home', 'دمبل في البيت'), hint: l('With a bench or chair', 'مع مقعد أو كرسي') },
    { value: 'home', label: l('Home, no weights', 'البيت بدون أوزان'), hint: l('Bodyweight and a band', 'وزن الجسم وشريط مطاطي') },
  ];
  const splits: Option<Split>[] = SPLITS.map((value) => {
    const block = splitBlock(value, p);
    const week = splitWeek({ ...p, split: value }).map((x) => x.short[k]).join(ar ? '، ' : ', ');
    return {
      value, label: SPLIT_NAME[value][k], hint: SPLIT_ABOUT[value][k], off: block !== null,
      more: block === 'days' ? l('Needs 3 days or more', 'يحتاج 3 أيام أو أكثر') : block === 'weights' ? l('Needs a gym or dumbbells', 'يحتاج ناديًا أو دمبل') : l(`Your week: ${week}`, `أسبوعك: ${week}`),
    };
  });
  const levels: Option<Profile['level']>[] = [
    { value: 'beginner', label: l('New', 'مبتدئ'), hint: l('Under 6 months', 'أقل من 6 أشهر') },
    { value: 'intermediate', label: l('Intermediate', 'متوسط'), hint: l('6 months to 2 years', '6 أشهر إلى سنتين') },
    { value: 'advanced', label: l('Advanced', 'متقدم'), hint: l('Over 2 years', 'أكثر من سنتين') },
  ];
  const times: Option<Profile['minutes']>[] = ([30, 45, 60, 75] as const).map((n) => ({ value: n, label: l(`${n} minutes`, `${n} دقيقة`) }));
  const limits: Option<Limit>[] = [{ value: 'knee', label: l('Knee', 'الركبة') }, { value: 'back', label: l('Lower back', 'أسفل الظهر') }, { value: 'shoulder', label: l('Shoulder', 'الكتف') }];
  const diets: Option<Profile['diet']>[] = [
    { value: 'all', label: l('Everything', 'كل شيء') }, { value: 'vegetarian', label: l('Vegetarian', 'نباتي'), hint: l('Eggs and dairy are fine', 'مع البيض والألبان') }, { value: 'vegan', label: l('Vegan', 'نباتي صرف'), hint: l('Nothing from animals', 'بدون أي منتج حيواني') },
  ];
  const counts: Option<Profile['mealsPerDay']>[] = [
    { value: 3, label: l('3 meals', '3 وجبات') }, { value: 4, label: l('3 meals and a snack', '3 وجبات وسناك') }, { value: 5, label: l('3 meals and 2 snacks', '3 وجبات وسناكان') },
  ];
  const CHEAP = { all: l('Simple food: eggs, chicken, rice, lentils and beans', 'أكل بسيط: بيض ودجاج ورز وعدس وفول'), vegetarian: l('Simple food: eggs, rice, lentils and beans', 'أكل بسيط: بيض ورز وعدس وفول'), vegan: l('Simple food: rice, lentils, chickpeas and beans', 'أكل بسيط: رز وعدس وحمص وفول') };
  const budgets: Option<Budget>[] = [
    { value: 100, label: l('About $100', 'نحو 100 دولار'), hint: CHEAP[p.diet] },
    { value: 200, label: l('About $200', 'نحو 200 دولار'), hint: l('More kinds of dishes', 'أطباق أكثر تنوعًا') },
    { value: 300, label: l('About $300', 'نحو 300 دولار'), hint: l('Almost every dish we have', 'أغلب الأطباق عندنا') },
    { value: 0, label: l('No limit', 'بدون حد') },
  ];
  const repeating: Option<Repeat>[] = [
    { value: 'same', label: l('The same meals every day', 'نفس الوجبات كل يوم'), hint: l('One schedule you keep for a month or more', 'جدول واحد ثابت تمشي عليه شهرًا أو أكثر') },
    { value: 'few', label: l('Two days in turn', 'يومان بالتناوب'), hint: l('One day this, the next day that', 'يوم بوجبات، واليوم الذي بعده بغيرها') },
    { value: 'daily', label: l('Different meals every day', 'وجبات مختلفة كل يوم'), hint: l('More cooking and more to buy', 'طبخ أكثر وأغراض أكثر') },
  ];
  const nameOf = <T,>(options: Option<T>[], v: T) => options.find((o) => o.value === v)?.label ?? '';
  const join = (list: string[]) => list.join(ar ? '، ' : ', ') || l('Nothing', 'لا شيء');

  const questions: Question[] = [
    { id: 'goal', auto: true, title: l('What do you want?', 'ما هدفك؟'), answer: nameOf(goals, p.goal), body: pick('goal', goals, l('Goal', 'الهدف')) },
    { id: 'sex', auto: true, title: l('Male or female?', 'ذكر أم أنثى؟'), note: l('The energy formula needs it.', 'معادلة السعرات تعتمد عليه.'), answer: nameOf(sexes, p.sex), body: pick('sex', sexes, l('Sex', 'الجنس')) },
    {
      id: 'body', title: l('Your numbers', 'قياساتك'), note: l('Scroll each wheel.', 'حرّك كل عجلة إلى رقمك.'),
      answer: l(`${p.age} years, ${p.heightCm} cm, ${p.weightKg} kg`, `${p.age} سنة، ${p.heightCm} سم، ${p.weightKg} كغ`),
      body: (
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          <Wheel label={l('Age', 'العمر')} unit={l('years', 'سنة')} min={LIMITS.age[0]} max={LIMITS.age[1]} value={p.age} onChange={(v) => set('age', v)} />
          <Wheel label={l('Height', 'الطول')} unit={l('cm', 'سم')} min={LIMITS.heightCm[0]} max={LIMITS.heightCm[1]} value={p.heightCm} onChange={(v) => set('heightCm', v)} />
          <Wheel label={l('Weight', 'الوزن')} unit={l('kg', 'كغ')} min={LIMITS.weightKg[0]} max={LIMITS.weightKg[1]} value={p.weightKg} onChange={(v) => set('weightKg', v)} />
        </div>
      ),
    },
    { id: 'lifestyle', auto: true, title: l('How is your day, outside training?', 'كيف يومك خارج التمرين؟'), answer: nameOf(lives, p.lifestyle), body: pick('lifestyle', lives, l('Your day', 'يومك')) },
    { id: 'trainDays', auto: true, title: l('How many days will you train?', 'كم يومًا ستتمرن في الأسبوع؟'), answer: nameOf(days, p.trainDays), body: pick('trainDays', days, l('Training days', 'أيام التمرين')) },
    { id: 'place', auto: true, skip: !trains, title: l('Where?', 'أين تتمرن؟'), answer: nameOf(places, p.place), body: pick('place', places, l('Place', 'المكان')) },
    { id: 'split', auto: true, skip: !trains, title: l('Which training system?', 'أي نظام تمرين تريد؟'), note: l('All of them work if you keep going. Pick the one you will enjoy.', 'كلها تنجح مع الالتزام، فاختر ما ترتاح له.'), answer: nameOf(splits, splitOf(p)), body: pick('split', splits, l('Training system', 'نظام التمرين'), splitOf(p)) },
    { id: 'minutes', auto: true, skip: !trains, title: l('How long is a session?', 'كم مدة التمرين الواحد؟'), answer: nameOf(times, p.minutes), body: pick('minutes', times, l('Minutes', 'المدة')) },
    { id: 'level', auto: true, skip: !trains, title: l('How long have you been training?', 'منذ متى تتمرن؟'), answer: nameOf(levels, p.level), body: pick('level', levels, l('Experience', 'الخبرة')) },
    {
      id: 'limits', skip: !trains, title: l('Does anything hurt?', 'هل يؤلمك شيء؟'), note: l('We leave out exercises that load it.', 'نستبعد التمارين التي تضغط عليه.'), answer: join(limits.filter((o) => p.limits.includes(o.value)).map((o) => o.label)),
      body: <Answers multi label={l('Pain', 'الألم')} options={limits} picked={(v) => p.limits.includes(v)} onPick={(v) => set('limits', toggle(p.limits, v))} />,
    },
    { id: 'bulk', auto: true, skip: p.goal !== 'gain', title: l('Which kind of bulk?', 'أي نوع تضخيم تريد؟'), note: l('Protein is the same in all three. What changes is how much you eat above what you burn.', 'البروتين واحد في الثلاثة، والفرق في السعرات فوق استهلاكك.'), answer: nameOf(bulks, computeTargets(p).bulk ?? 'lean'), body: pick('bulk', bulks, l('Kind of bulk', 'نوع التضخيم'), p.bulk ?? 'lean') },
    { id: 'diet', auto: true, title: l('What do you eat?', 'ما نوع أكلك؟'), note: l('Every recipe is free of pork and alcohol.', 'كل الوصفات خالية من لحم الخنزير والكحول.'), answer: nameOf(diets, p.diet), body: pick('diet', diets, l('Diet', 'نوع الأكل')) },
    {
      id: 'avoid', title: l('Any allergies, or food you do not eat?', 'عندك حساسية، أو شيء لا تأكله؟'), note: l('Tap everything we should leave out. You can change it later.', 'اضغط على كل ما تريد استبعاده، وتقدر تغيّره لاحقًا.'),
      answer: join([...ALLERGENS.filter((a) => p.avoid.includes(a.value)).map((a) => a.label[k]), ...(p.without ?? []).map((w) => (ar ? WITHOUT[w].ar : WITHOUT[w].en))]),
      body: (
        <div className="space-y-7">
          <MultiChoice<Allergen> label={l('Common allergies', 'الحساسيات الشائعة')} value={p.avoid} onChange={(v) => set('avoid', v)} options={ALLERGENS.map((a) => ({ value: a.value, label: a.label[k] }))} />
          <MultiChoice<Unwanted> label={l('Other food', 'أطعمة أخرى')} value={p.without ?? []} onChange={(v) => set('without', v)} options={UNWANTED.map((w) => ({ value: w, label: ar ? WITHOUT[w].ar : WITHOUT[w].en }))} />
          <p className="text-[14px] leading-relaxed text-ink-500">{l('We read the ingredient lists for you. With a serious allergy, check every label yourself too.', 'نفحص قوائم المكونات عنك. وإن كانت حساسيتك شديدة، فتأكد بنفسك أيضًا من كل عبوة.')}</p>
        </div>
      ),
    },
    { id: 'mealsPerDay', auto: true, title: l('How many meals a day?', 'كم وجبة في اليوم؟'), answer: nameOf(counts, p.mealsPerDay), body: pick('mealsPerDay', counts, l('Meals', 'الوجبات')) },
    { id: 'budget', auto: true, title: l('How much can you spend on food in a month?', 'كم ميزانية أكلك في الشهر؟'), note: l('For one person. Prices are approximate, close to those in Jordan.', 'لشخص واحد. الأسعار تقريبية وقريبة من أسعار الأردن.'), answer: nameOf(budgets, p.budget ?? 0), body: pick('budget', budgets, l('Budget', 'الميزانية'), p.budget ?? 0) },
    { id: 'repeat', auto: true, title: l('Should your meals repeat?', 'تريد وجباتك تتكرر أم تتغير؟'), note: l('Repeating is easier to cook and shop for, and you can swap any meal later.', 'التكرار أسهل في الطبخ والتسوق، وتقدر تبدّل أي وجبة لاحقًا.'), answer: nameOf(repeating, p.repeat ?? 'daily'), body: pick('repeat', repeating, l('Repeating', 'التكرار'), p.repeat ?? 'daily') },
    {
      id: 'more', title: l('Your daily numbers', 'أرقامك اليومية'), answer: l('Pace, cooking time, Ramadan', 'السرعة ووقت الطبخ ورمضان'),
      body: (
        <div className="space-y-8">
          <dl className="grid grid-cols-2 gap-px border border-ink-100 bg-ink-100 sm:grid-cols-4">
            {([[t.average.kcal, l('kcal', 'سعرة')], [t.average.protein, l('g protein', 'غ بروتين')], [t.average.carbs, l('g carbs', 'غ كربوهيدرات')], [t.average.fat, l('g fat', 'غ دهون')]] as const).map(([n, name]) => (
              <div key={name} className="flex flex-col-reverse bg-cream-50 px-4 py-4"><dt className="text-[14px] text-ink-500">{name}</dt><dd className="text-3xl font-semibold tabular-nums">{n}</dd></div>
            ))}
          </dl>
          {t.notices.length > 0 && <div className="space-y-1.5 border-s-2 border-sage-600 ps-4 text-[15px] leading-relaxed text-ink-700">{t.notices.map((n) => <p key={n}>{noticeText(n, l)}</p>)}</div>}
          {p.goal === 'lose' && (
            <Choice label={l('Pace', 'السرعة')} value={p.pace} onChange={(v) => set('pace', v)} columns="grid-cols-3" options={[{ value: 'gentle', label: l('Gentle', 'هادئة') }, { value: 'standard', label: l('Balanced', 'متوازنة') }, { value: 'fast', label: l('Faster', 'أسرع') }]} />
          )}
          <Choice label={l('Cooking time per meal', 'وقت الطبخ للوجبة')} value={p.maxMinutes} onChange={(v) => set('maxMinutes', v)} columns="grid-cols-3" options={[{ value: 20, label: l('20 min', '20 دقيقة') }, { value: 35, label: l('35 min', '35 دقيقة') }, { value: 0, label: l('Any', 'مفتوح') }]} />
          <div>
            <label htmlFor="c-fat" className="mb-3 block text-[15px] font-semibold text-ink-900">{l('Body fat, if you know it', 'نسبة الدهون، إن كنت تعرفها')}</label>
            <div className="flex h-[52px] max-w-[180px] items-center border border-ink-200 focus-within:border-sage-600">
              <input id="c-fat" inputMode="decimal" dir="ltr" value={fat} className="h-full w-full min-w-0 bg-transparent px-3.5 text-lg tabular-nums outline-none rtl:text-right" onChange={(e) => {
                // Arabic keyboards type Arabic digits.
                const v = e.target.value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٫]/g, '.').replace(/[^\d.]/g, '').slice(0, 4);
                const n = Number(v);
                setFat(v);
                set('bodyFat', v && n >= LIMITS.bodyFat[0] && n <= LIMITS.bodyFat[1] ? n : undefined);
              }} />
              <span className="px-3 text-ink-500">%</span>
            </div>
          </div>
          <MultiChoice<'low' | 'batch' | 'ramadan'> label={l('Extras', 'إضافات')} value={[...(p.carbs === 'low' ? ['low' as const] : []), ...(p.batch ? ['batch' as const] : []), ...(p.ramadan ? ['ramadan' as const] : [])]}
            onChange={(v) => setP((o) => ({ ...o, carbs: v.includes('low') ? 'low' : 'balanced', batch: v.includes('batch'), ramadan: v.includes('ramadan') }))} options={[
              ...(p.repeat === 'same' || p.repeat === 'few' ? [] : [{ value: 'batch' as const, label: l('Cook once, eat twice', 'اطبخ مرة وكُل مرتين') }]), { value: 'low', label: l('Low carbohydrate', 'كربوهيدرات منخفضة') }, { value: 'ramadan', label: l('Ramadan schedule', 'جدول رمضان') },
            ]} />
        </div>
      ),
    },
  ];
  const open = questions.filter((q) => !q.skip);
  const i = open.findIndex((q) => q.id === at);
  const q = open[i];
  const last = i === open.length - 1;

  const show = (id: string | null, backwards = false) => { setBack(backwards); setAt(id); window.scrollTo({ top: 0, behavior: 'instant' }); };
  function advance(id: string) {
    if (editing) { show(null, true); return; }
    // The answer decides which questions are left: no training means no questions about it.
    const order = questions.filter((x) => !x.skip).map((x) => x.id);
    const n = order[order.indexOf(id) + 1];
    if (n) show(n);
  }
  const moveOn = useEffectEvent((id: string) => { setAnswered(null); advance(id); });
  useEffect(() => {
    if (!answered) return;
    // Long enough to see the answer being marked, short enough to feel immediate.
    const id = window.setTimeout(() => moveOn(answered), 220);
    return () => window.clearTimeout(id);
  }, [answered]);
  function build() {
    setBusy(true);
    // Let the button paint its busy state before the planner runs.
    window.setTimeout(() => { createPlan(p.goal === 'gain' ? { ...p, bulk: p.bulk ?? 'lean' } : p, isoDay()); setBusy(false); onDone(); window.scrollTo({ top: 0, behavior: 'instant' }); }, 60);
  }

  const fewText = few && <p role="alert" className="mt-6 border-s-2 border-terracotta-500 ps-4 text-[15px] leading-relaxed text-ink-700">{l('Too few recipes are left with these choices. Bring one of them back.', 'بقيت وصفات قليلة جدًا مع هذه الاختيارات. أرجع واحدًا منها.')}</p>;
  const goBack = q ? (editing ? () => show(null, true) : i > 0 ? () => show(open[i - 1].id, true) : onCancel) : onCancel;
  const main = 'flex h-[52px] flex-1 items-center justify-center bg-sage-600 text-[16px] font-semibold text-white hover:bg-sage-700 disabled:opacity-60';

  return (
    <div className="mx-auto max-w-2xl px-5 pb-36 pt-6 md:pt-12">
      {q && !editing && (
        <div className="mb-7 h-1 bg-ink-100" role="progressbar" aria-valuemin={1} aria-valuemax={open.length} aria-valuenow={i + 1} aria-label={l('Progress', 'التقدم')}>
          <div className="h-full bg-sage-600 transition-[width] duration-500 ease-out" style={{ width: `${((i + 1) / open.length) * 100}%` }} />
        </div>
      )}
      <div key={at ?? 'list'} className={back ? 'step-back' : 'step-on'}>
        {q ? (
          <>
            <h1 className="text-[1.75rem] font-semibold leading-tight text-ink-900 md:text-4xl">{q.title}</h1>
            {q.note && <p className="mt-2 text-[16px] leading-relaxed text-ink-500">{q.note}</p>}
            <div className="mt-7">{q.body}</div>
            {(q.id === 'avoid' || q.id === 'more') && fewText}
            {i === 0 && !editing && !onCancel && <AccountHint to="/plan" className="mt-10" title={['Already have a plan?', 'لديك خطة محفوظة؟']} text={['Sign in and it opens here.', 'ادخل بحسابك فتفتح هنا.']} />}
          </>
        ) : (
          <>
            <h1 className="text-[1.75rem] font-semibold text-ink-900 md:text-4xl">{l('Your answers', 'إجاباتك')}</h1>
            <p className="mt-2 text-[16px] leading-relaxed text-ink-500">{l('Change what you want. The plan is made again with the new answers.', 'غيّر ما تريد، ثم نبني الخطة من جديد على إجاباتك.')}</p>
            <ul className="mt-7 border-y border-ink-100">
              {open.map((x) => (
                <li key={x.id} className="border-b border-ink-100 last:border-b-0">
                  <button type="button" onClick={() => show(x.id)} className="flex min-h-[64px] w-full items-center justify-between gap-4 px-1 py-3 text-start">
                    <span><span className="block text-[14px] text-ink-500">{x.title}</span><span className="mt-0.5 block text-[17px] font-medium text-ink-900">{x.answer}</span></span>
                    <ChevronRight className="rtl-flip h-5 w-5 flex-none text-ink-300" />
                  </button>
                </li>
              ))}
            </ul>
            {fewText}
          </>
        )}
      </div>

      <div className="glass fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-2xl gap-3 px-5 py-3">
          {goBack && !(q && editing) && <button type="button" onClick={goBack} className="h-[52px] border border-ink-200 px-6 text-[16px] font-medium text-ink-900 hover:border-ink-900">{q ? l('Back', 'رجوع') : l('Cancel', 'إلغاء')}</button>}
          {!q || (last && !editing)
            ? <button type="button" onClick={build} disabled={busy || few} className={main}>{busy ? l('Building your schedules', 'نجهّز جدوليك') : editing ? l('Make the plan again', 'ابنِ الخطة من جديد') : trains ? l('Build both schedules', 'ابنِ الجدولين') : l('Build my schedule', 'ابنِ جدولي')}</button>
            : editing ? <button type="button" onClick={() => show(null, true)} className={main}>{l('Done', 'تم')}</button>
              : <button type="button" onClick={() => advance(q.id)} disabled={(q.auto && !seen.includes(q.id)) || (q.id === 'avoid' && few)} className={main}>{l('Next', 'التالي')}</button>}
        </div>
      </div>
    </div>
  );
}
