import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, ChefHat, Droplets, Film, GlassWater, GraduationCap, MapPin, Newspaper, Star, Tv, Zap, type LucideIcon } from 'lucide-react';
import { EXAMPLE, exampleDay, nowIn } from '../components/home/day';
import PlateDemo from '../components/home/PlateDemo';
import Stage from '../components/home/Stage';
import { useAccount } from '../account/state';
import { useTranslation } from '../i18n';

const MyStage = lazy(() => import('../components/home/MyStage'));
const MyDay = lazy(() => import('../components/home/MyDay'));
const Schedules = lazy(() => import('../components/home/Schedules'));
const ArabPicks = lazy(() => import('../components/home/ArabPicks'));

/** The plan engine is only downloaded for visitors who already made a plan. */
const hasPlan = () => { try { return localStorage.getItem('zaytoun:coach:v1') !== null; } catch { return false; } };

const SHELVES: [to: string, en: string, ar: string, image: string][] = [
  ['/recipes?goal=protein', 'High protein', 'بروتين عالٍ', '/arab-fit/machboos.webp'], ['/recipes?goal=quick', '20 minutes or less', '20 دقيقة أو أقل', '/arab-fit/hummus.webp'],
  ['/recipes?goal=light', 'Up to 400 kcal', 'حتى 400 سعرة', '/arab-fit/fattoush.webp'], ['/recipes?category=Breakfast', 'Breakfast', 'فطور', '/arab-fit/manakish.webp'],
  ['/recipes?category=Vegetarian', 'Vegetarian', 'نباتي', '/arab-fit/couscous.webp'], ['/recipes?category=Seafood', 'Fish and seafood', 'سمك وبحري', '/arab-fit/masgouf.webp'],
  ['/recipes?category=Dessert', 'Something sweet', 'شيء حلو', '/arab-fit/kunafa.webp'],
];
const LIBRARIES: [to: string, en: string, ar: string, icon: LucideIcon][] = [
  ['/arab-cuisine', 'Arab kitchen', 'المطبخ العربي', Star], ['/academy', 'Cooking lessons', 'دروس الطبخ', GraduationCap], ['/videos', 'Recipe videos', 'فيديوهات الوصفات', Tv], ['/drinks', 'Drinks', 'المشروبات', GlassWater],
  ['/sauces', 'Sauces', 'الصلصات', Droplets], ['/shorts', 'Short videos', 'فيديوهات قصيرة', Zap], ['/films', 'Food films', 'أفلام الطعام', Film], ['/chefs', 'Chefs', 'الطهاة', ChefHat],
  ['/markets', 'Cities and markets', 'مدن وأسواق', MapPin], ['/magazines', 'Magazines', 'المجلات', Newspaper],
];

const Section = ({ title, to, more, children }: { title: string; to?: string; more?: string; children: ReactNode }) => (
  <section className="container-wide mt-14 md:mt-20">
    <div className="mb-5 flex items-baseline justify-between gap-4 md:mb-7">
      <h2 className="text-2xl font-semibold md:text-3xl">{title}</h2>
      {to && <Link to={to} className="inline-flex min-h-11 flex-none items-center gap-1.5 text-[15px] font-medium text-sage-600 hover:text-sage-700">{more}<ArrowRight className="rtl-flip h-4 w-4" /></Link>}
    </div>
    {children}
  </section>
);

export default function HomePage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  // Drawn again when a plan arrives from the account.
  useAccount();
  const mine = hasPlan();

  useEffect(() => { document.title = l('Zaytoun | Recipes, meals and training in one plan', 'زيتون | وصفاتك وتمارينك في خطة واحدة'); });

  const parts = useMemo(() => exampleDay(ar), [ar]);
  const [start] = useState(() => nowIn(new Date().getHours(), 4));
  const sum = (k: 'kcal' | 'protein') => EXAMPLE.reduce((n, m) => n + m[k], 0);

  return (
    <div className="pb-4">
      {mine ? (
        <>
          <Suspense fallback={<div className="stage under-header bg-ink-900" aria-busy="true" />}><MyStage /></Suspense>
          <section className="container-wide mt-10 md:mt-14"><Suspense fallback={<div className="min-h-[470px] border border-ink-100" aria-busy="true" />}><MyDay /></Suspense></section>
        </>
      ) : (
        <Stage parts={parts} start={start} label={l('An example day', 'مثال ليوم واحد')}>
          <h1 className="max-w-[14ch] text-[2.1rem] font-semibold leading-[1.1] md:text-6xl">{l('Your meals and training, in one plan', 'وصفاتك وتمارينك في خطة واحدة')}</h1>
          <p className="mt-1.5 text-[15px] tabular-nums text-white/80 md:text-lg">{l(`This whole day is ${sum('kcal')} kcal, ${sum('protein')} g protein.`, `هذا اليوم كله ${sum('kcal')} سعرة، ${sum('protein')} غ بروتين.`)}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 md:max-w-md">
            <Link to="/plan" className="btn-light">{l('Make my plan', 'اصنع خطتي')}</Link>
            <Link to="/recipes" className="btn-ghost">{l('Browse recipes', 'تصفح الوصفات')}</Link>
            <Link to="/scan" className="btn-primary col-span-2"><Camera aria-hidden className="h-5 w-5" />{l('Photograph your meal, see its calories', 'صوّر وجبتك واعرف سعراتها')}</Link>
          </div>
        </Stage>
      )}

      <PlateDemo />

      {!mine && (
        <Section title={l('A few questions, two schedules', 'أسئلة قصيرة، وجدولان لك')}>
          <Suspense fallback={<div className="min-h-[900px]" aria-busy="true" />}><Schedules /></Suspense>
          <p className="mt-1 text-[15px] text-ink-500">{l('Free. No account needed, and signing in keeps your plan on all your devices.', 'مجاني ولا يحتاج حساباً، وتسجيل الدخول يحفظ خطتك على كل أجهزتك.')}</p>
        </Section>
      )}

      <Section title={l('What are you in the mood for?', 'ماذا تشتهي اليوم؟')} to="/recipes" more={l('All recipes', 'كل الوصفات')}>
        <ul className="rail gap-3 md:gap-4">
          {SHELVES.map(([to, en, arName, image]) => (
            <li key={to} className="w-[58vw] max-w-[270px] flex-none snap-start">
              <Link to={to} className="group relative block aspect-[3/4] overflow-hidden bg-cream-200">
                <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                <span className="shade absolute inset-x-0 bottom-0 px-4 pb-4 pt-20 text-xl font-semibold text-white">{l(en, arName)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Link to="/recipe/fr-af-mansaf" state={{ image: '/arab-fit/mansaf.webp' }} className="group relative mt-16 block aspect-[4/5] overflow-hidden bg-ink-900 text-white md:mt-24 md:aspect-auto md:h-[82svh] md:max-h-[760px]">
        <picture><source media="(min-width: 768px)" srcSet="/day/mansaf-wide.webp" /><img src="/day/mansaf.webp" alt="" loading="lazy" className="drift h-full w-full object-cover" /></picture>
        <span className="shade absolute inset-x-0 bottom-0 pt-40">
          <span className="container-wide block pb-8 md:pb-14">
            <span className="block text-5xl font-semibold leading-tight md:text-7xl">{l('Mansaf', 'المنسف')}</span>
            <span className="mt-2 block max-w-[36ch] text-[17px] leading-relaxed text-white/90 md:text-xl">{l('The dish of Jordan, in a home portion: 773 kcal and 55 g protein.', 'طبق الأردن الأول، بحصة منزلية: 773 سعرة و55 غ بروتين.')}</span>
            <span className="btn-light mt-5">{l('See the recipe', 'شاهد الوصفة')}</span>
          </span>
        </span>
      </Link>

      <Section title={l('Our dishes, measured', 'أطباقنا، محسوبة')} to="/recipes?category=Arabic" more={l('All Arab dishes', 'كل الأطباق العربية')}>
        <Suspense fallback={<div className="min-h-[300px]" aria-busy="true" />}><ArabPicks /></Suspense>
      </Section>

      <section className="mt-14 grid gap-1 md:mt-20 md:grid-cols-3">
        {([
          ['/workouts', '/day/dumbbells-wide.webp', l('Exercise library', 'مكتبة التمارين'), l('Search by muscle or equipment, and see every move.', 'ابحث بالعضلة أو بالأداة، وشاهد كل حركة.')],
          ['/fitness', '/plan-photos/chicken-bowl.webp', l('Nutrition guide', 'دليل التغذية'), l('Where to get protein, and what the research says about supplements.', 'من أين تحصل على البروتين، وماذا تقول الأبحاث عن المكملات.')],
          ['/shorts', '/plan-photos/bulgogi.webp', l('Short videos', 'فيديوهات قصيرة'), l('Quick dishes, one swipe at a time.', 'أطباق سريعة، تمرّ عليها بإصبعك.')],
        ]).map(([to, image, title, text]) => (
          <Link key={to} to={to} className="group relative block aspect-[4/3] overflow-hidden bg-ink-900 text-white md:aspect-[4/5]">
            <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            <span className="shade absolute inset-x-0 bottom-0 px-5 pb-6 pt-28 md:px-8 md:pb-8">
              <span className="flex items-center justify-between gap-4 text-[1.65rem] font-semibold leading-tight">{title}<ArrowRight className="rtl-flip h-6 w-6 flex-none" /></span>
              <span className="mt-1 block max-w-[40ch] text-[16px] leading-relaxed text-white/85">{text}</span>
            </span>
          </Link>
        ))}
      </section>

      <Section title={l('More in Zaytoun', 'المزيد في زيتون')}>
        <ul className="grid grid-cols-2 gap-x-4 md:gap-x-8 lg:grid-cols-5">
          {LIBRARIES.map(([to, en, arName, Icon]) => (
            <li key={to}><Link to={to} className="flex min-h-14 items-center gap-3 border-b border-ink-100 text-[16px] hover:text-sage-600"><Icon className="h-5 w-5 flex-none text-ink-500" strokeWidth={1.7} />{l(en, arName)}</Link></li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
