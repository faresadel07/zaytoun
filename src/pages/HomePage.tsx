import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat, Droplets, Film, GlassWater, GraduationCap, MapPin, Newspaper, Star, Tv, Zap, type LucideIcon } from 'lucide-react';
import { useTranslation } from '../i18n';

const ExampleDay = lazy(() => import('../components/home/ExampleDay'));
const MyDay = lazy(() => import('../components/home/MyDay'));
const ArabPicks = lazy(() => import('../components/home/ArabPicks'));

/** The plan engine is only downloaded for visitors who already made a plan. */
const hasPlan = () => { try { return localStorage.getItem('zaytoun:coach:v1') !== null; } catch { return false; } };

const SHELVES: [to: string, en: string, ar: string, image: string][] = [
  ['/recipes?goal=protein', 'High protein', 'بروتين عالٍ', '/arab-fit/kofta.webp'], ['/recipes?goal=light', 'Up to 400 kcal', 'حتى 400 سعرة', '/arab-fit/molokhia.webp'],
  ['/recipes?goal=quick', '20 minutes or less', '20 دقيقة أو أقل', '/arab-fit/ful-tahini.webp'], ['/recipes?category=Vegetarian', 'Vegetarian', 'نباتي', '/arab-fit/tabbouleh.webp'],
  ['/recipes?category=Seafood', 'Fish and seafood', 'سمك وبحري', '/arab-fit/sayadieh.webp'], ['/recipes?category=Breakfast', 'Breakfast', 'فطور', '/arab-fit/falafel.webp'],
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
  const mine = hasPlan();

  useEffect(() => { document.title = l('Zaytoun | Recipes, meals and training in one plan', 'زيتون | وصفاتك وتمارينك في خطة واحدة'); });

  return (
    <div className="pb-4">
      <section className="container-wide grid grid-cols-1 gap-8 pt-8 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-center lg:gap-16">
        <div>
          <h1 className="max-w-[14ch] text-[2.5rem] font-semibold leading-[1.1] md:text-6xl">{l('Your meals and training, in one plan', 'وصفاتك وتمارينك في خطة واحدة')}</h1>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink-600 md:text-lg">
            {l('Answer a few questions and get two schedules: meals measured in grams, and training. Change any meal, leave out what you are allergic to, then download it all as a PDF in Arabic or English.', 'أجب عن أسئلة قصيرة وخذ جدولين: وجبات محسوبة بالغرام، وتمارين. غيّر أي وجبة، واستبعد ما عندك حساسية منه، ثم نزّل كل شيء ملف PDF بالعربية أو الإنجليزية.')}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/plan" className="btn-primary">{mine ? l('Open my plan', 'افتح خطتي') : l('Make my two schedules', 'اصنع جدوليّ')}</Link>
            {mine ? <Link to="/plan?new=1" className="btn-outline">{l('Make new schedules', 'اصنع جدولين جديدين')}</Link> : <Link to="/recipes" className="btn-outline">{l('Browse recipes', 'تصفح الوصفات')}</Link>}
          </div>
          <p className="mt-5 text-[14px] text-ink-500">{l('Free, with no account. Your data stays on your device.', 'مجاني وبلا حساب، وبياناتك تبقى على جهازك.')}</p>
        </div>
        <Suspense fallback={<div className="min-h-[470px] border border-ink-100" aria-busy="true" />}>{mine ? <MyDay /> : <ExampleDay />}</Suspense>
      </section>

      <Section title={l('What do you need today?', 'ماذا تحتاج اليوم؟')} to="/recipes" more={l('All recipes', 'كل الوصفات')}>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:grid-cols-6">
          {SHELVES.map(([to, en, arName, image]) => (
            <li key={to}><Link to={to} className="group block"><span className="block aspect-square overflow-hidden bg-cream-200"><img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" /></span><span className="mt-2.5 block text-[16px] font-semibold group-hover:text-sage-600">{l(en, arName)}</span></Link></li>
          ))}
        </ul>
      </Section>

      <Section title={l('Arab dishes, measured', 'أطباقنا، محسوبة')} to="/recipes?category=Arabic" more={l('All Arab dishes', 'كل الأطباق العربية')}>
        <Suspense fallback={<div className="min-h-[600px]" aria-busy="true" />}><ArabPicks /></Suspense>
      </Section>

      <section className="container-wide mt-14 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-6">
        {([
          ['/fitness', l('Nutrition guide', 'دليل التغذية'), l('Where to get protein, what to eat around training, and what the research says about supplements.', 'من أين تحصل على البروتين، وماذا تأكل حول التمرين، وماذا تقول الأبحاث عن المكملات.')],
          ['/workouts', l('Exercise library', 'مكتبة التمارين'), l('Search by muscle or equipment, with photos of every movement.', 'ابحث بالعضلة أو بالأداة، مع صور لكل حركة.')],
        ]).map(([to, title, text]) => (
          <Link key={to} to={to} className="group bg-sage-50 p-6 md:p-8">
            <h2 className="flex items-center justify-between gap-4 text-2xl font-semibold">{title}<ArrowRight className="rtl-flip h-5 w-5 flex-none text-sage-600" /></h2>
            <p className="mt-2 max-w-[52ch] text-[16px] leading-relaxed text-ink-600">{text}</p>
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
