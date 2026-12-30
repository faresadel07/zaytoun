import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useInstall } from '../hooks/useInstall';
import { useTranslation } from '../i18n';

const COLUMNS: { en: string; ar: string; links: [to: string, en: string, ar: string][] }[] = [
  { en: 'Plan', ar: 'الخطة', links: [
    ['/plan', 'My plan', 'خطتي'], ['/scan', 'Count a plate from a photo', 'صوّر طبقك'], ['/fitness', 'Nutrition guide', 'دليل التغذية'], ['/workouts', 'Exercises', 'التمارين'], ['/workouts?tab=programs', 'Training programs', 'برامج التدريب'],
  ] },
  { en: 'Recipes', ar: 'الوصفات', links: [
    ['/recipes', 'All recipes', 'كل الوصفات'], ['/arab-cuisine', 'Arab kitchen', 'المطبخ العربي'], ['/recipes?goal=protein', 'High protein', 'بروتين عالٍ'], ['/favorites', 'Saved', 'المفضلة'],
  ] },
  { en: 'Watch and read', ar: 'شاهد واقرأ', links: [
    ['/academy', 'Cooking lessons', 'دروس الطبخ'], ['/videos', 'Recipe videos', 'فيديوهات الوصفات'], ['/films', 'Food films', 'أفلام الطعام'], ['/magazines', 'Magazines', 'المجلات'],
  ] },
  { en: 'Zaytoun', ar: 'زيتون', links: [
    ['/account', 'My account', 'حسابي'], ['/about', 'About', 'عن زيتون'], ['/donate', 'Support the project', 'ادعم المشروع'], ['/privacy', 'Privacy', 'الخصوصية'], ['/terms', 'Terms', 'الشروط'],
  ] },
];

const link = 'inline-flex min-h-11 items-center text-[15px] text-cream-100/75 transition-colors hover:text-cream-50';

export default function Footer() {
  const { language } = useTranslation();
  const install = useInstall();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);

  return (
    <footer className="mt-20 bg-ink-900 text-cream-50">
      <div className="container-wide py-12 md:py-16">
        <nav aria-label={l('Footer', 'روابط أسفل الصفحة')} className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
          {COLUMNS.map((c) => (
            <div key={c.en}>
              <h2 className="text-[15px] font-semibold">{l(c.en, c.ar)}</h2>
              <ul className="mt-1.5">
                {c.links.map(([to, en, arName]) => <li key={to}><Link to={to} className={link}>{l(en, arName)}</Link></li>)}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-cream-100/15 pt-5">
          <p className="flex min-h-11 items-center text-[14px] text-cream-100/60">{l(`© ${new Date().getFullYear()} Zaytoun. Made in Jordan by Faris Hamdan.`, `© ${new Date().getFullYear()} زيتون. صنعه فارس حمدان في الأردن.`)}</p>
          <div className="flex flex-wrap items-center gap-x-6">
            {install && <button type="button" onClick={() => void install()} className={`${link} gap-2`}><Download className="h-4 w-4" />{l('Install as an app', 'ثبّته كتطبيق')}</button>}
            <a href="https://www.instagram.com/zaytounonline" target="_blank" rel="noopener noreferrer" className={link}>{l('Instagram', 'إنستغرام')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
