import { Link } from 'react-router-dom';
import ExerciseMotion from '../../coach/ui/ExerciseMotion';
import { useTranslation } from '../../i18n';

const MEALS: [image: string, en: string, ar: string, grams: string][] = [
  ['/arab-fit/ful-tahini.webp', 'Ful with tahini', 'فول بالطحينة', '504'], ['/arab-fit/maqluba.webp', 'Chicken maqluba', 'مقلوبة دجاج', '627'],
  ['/arab-fit/mutabbal.webp', 'Mutabbal', 'متبّل', '219'], ['/arab-fit/molokhia.webp', 'Molokhia', 'ملوخية', '365'],
];
const MOVES: [id: string, en: string, ar: string][] = [
  ['Dumbbell_Bench_Press', 'Dumbbell bench press', 'ضغط الصدر بالدمبل'], ['Wide-Grip_Lat_Pulldown', 'Lat pulldown', 'سحب علوي بالجهاز'], ['Barbell_Squat', 'Back squat', 'سكوات بالبار'], ['Side_Lateral_Raise', 'Lateral raise', 'رفرفة جانبية'],
];

/** What the visitor gets: a meal schedule and a training schedule, side by side. */
export default function Schedules() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const head = (title: string, text: string) => <><h3 className="text-xl font-semibold">{title}</h3><p className="mt-1 text-[15px] leading-relaxed text-ink-600">{text}</p></>;
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
      <div>
        {head(l('Your meals', 'جدول الأكل'), l('Measured in grams for your body. Change any meal, and leave out what you are allergic to.', 'محسوب بالغرام على جسمك. غيّر أي وجبة، واستبعد ما عندك حساسية منه.'))}
        <ul className="mt-4 grid grid-cols-2 gap-1">
          {MEALS.map(([image, en, arName, kcal]) => (
            <li key={image} className="relative aspect-[4/3] overflow-hidden bg-cream-200">
              <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
              <span className="shade absolute inset-x-0 bottom-0 px-3 pb-2.5 pt-10 text-white"><span className="block text-[15px] font-semibold leading-snug">{l(en, arName)}</span><span className="block text-[13px] tabular-nums text-white/85">{l(`${kcal} kcal`, `${kcal} سعرة`)}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        {head(l('Your training', 'جدول التمارين'), l('Pick the system you like. Every move is shown moving, with its steps.', 'اختر النظام الذي يعجبك. كل حركة تراها تتحرك أمامك مع خطواتها.'))}
        <ul className="mt-4 grid grid-cols-2 gap-1">
          {MOVES.map(([id, en, arName]) => (
            <li key={id} className="relative">
              <ExerciseMotion id={id} className="aspect-[4/3]" />
              <span className="shade absolute inset-x-0 bottom-0 px-3 pb-2.5 pt-10 text-[15px] font-semibold leading-snug text-white">{l(en, arName)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="lg:col-span-2">
        <Link to="/plan" className="btn-primary w-full md:w-auto">{l('Make my two schedules', 'اصنع جدوليّ')}</Link>
        <p className="mt-3 text-[15px] text-ink-500">{l('Then download both as one PDF, in Arabic or English.', 'ثم نزّل الاثنين في ملف PDF واحد، بالعربية أو الإنجليزية.')}</p>
      </div>
    </div>
  );
}
