import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Activity, CalendarCheck, Camera, ChefHat, ChevronDown, Droplets, Dumbbell, Film, GlassWater, GraduationCap, Heart, Home, Info, MapPin,
  Menu, Moon, Newspaper, Search, Shuffle, Star, Sun, Tv, UserRound, Utensils, Zap, type LucideIcon,
} from 'lucide-react';
import { useAccount } from '../account/state';
import { useFavorites } from '../hooks/useFavorites';
import { useSurpriseRecipe } from '../hooks/useSurpriseRecipe';
import { useTheme } from '../hooks/useTheme';
import Mark from './Mark';
import { useTranslation } from '../i18n';
import { Sheet } from './Sheet';
import SmartSearchInput from './SmartSearchInput';

interface NavItem { to: string; en: string; ar: string; icon: LucideIcon }
const MAIN: NavItem[] = [
  { to: '/plan', en: 'My plan', ar: 'خطتي', icon: CalendarCheck },
  { to: '/recipes', en: 'Recipes', ar: 'الوصفات', icon: Utensils },
  { to: '/arab-cuisine', en: 'Arab kitchen', ar: 'المطبخ العربي', icon: Star },
  { to: '/fitness', en: 'Nutrition guide', ar: 'دليل التغذية', icon: Activity },
  { to: '/workouts', en: 'Exercises', ar: 'التمارين', icon: Dumbbell },
];
const MORE: NavItem[] = [
  { to: '/scan', en: 'Count a plate from a photo', ar: 'صوّر طبقك', icon: Camera },
  { to: '/drinks', en: 'Drinks', ar: 'المشروبات', icon: GlassWater },
  { to: '/sauces', en: 'Sauces', ar: 'الصلصات', icon: Droplets },
  { to: '/academy', en: 'Cooking lessons', ar: 'دروس الطبخ', icon: GraduationCap },
  { to: '/videos', en: 'Videos', ar: 'الفيديوهات', icon: Tv },
  { to: '/shorts', en: 'Short videos', ar: 'فيديوهات قصيرة', icon: Zap },
  { to: '/films', en: 'Food films', ar: 'أفلام الطعام', icon: Film },
  { to: '/chefs', en: 'Chefs', ar: 'الطهاة', icon: ChefHat },
  { to: '/markets', en: 'Cities and markets', ar: 'مدن وأسواق', icon: MapPin },
  { to: '/markets?view=restaurants', en: 'Famous restaurants', ar: 'مطاعم مشهورة', icon: Star },
  { to: '/magazines', en: 'Magazines', ar: 'المجلات', icon: Newspaper },
];
const TABS: NavItem[] = [
  { to: '/', en: 'Home', ar: 'الرئيسية', icon: Home }, MAIN[1], MAIN[0], MAIN[4],
  { to: '/favorites', en: 'Saved', ar: 'المفضلة', icon: Heart },
];

const iconButton = 'grid h-11 w-11 place-items-center text-ink-900 transition-colors hover:bg-ink-100';

export default function Header() {
  const { pathname } = useLocation();
  // A new page closes whatever was open.
  return <Bar key={pathname} pathname={pathname} />;
}

function Bar({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState<'menu' | 'search' | 'more' | null>(null);
  const [q, setQ] = useState('');
  const { favorites } = useFavorites();
  const { signed, name: person } = useAccount();
  const { theme, toggle: toggleTheme } = useTheme();
  const { surprise, loading } = useSurpriseRecipe();
  const { t, language, toggle: toggleLanguage } = useTranslation();
  const ar = language === 'ar';
  const name = (i: NavItem) => (ar ? i.ar : i.en);
  const brand = ar ? 'زيتون' : 'Zaytoun';

  useEffect(() => {
    if (open !== 'more' && open !== 'search') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    const onClick = (e: MouseEvent) => { if (!(e.target as Element).closest('[data-site-header]')) setOpen(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [open]);

  return (
    <>
      <header data-site-header className="glass sticky top-0 z-40 border-b border-ink-100">
        <div className="container-wide flex h-14 items-center gap-2 md:h-16">
          <Link to="/" className="flex h-11 flex-none items-center gap-2.5" aria-label={ar ? 'زيتون، الصفحة الرئيسية' : 'Zaytoun home'}>
            <Mark className="h-8 w-auto" />
            <span className="text-xl font-semibold">{brand}</span>
          </Link>

          <nav aria-label={ar ? 'أقسام الموقع' : 'Site sections'} className="ms-6 hidden flex-1 items-center gap-1 lg:flex">
            {MAIN.map((i) => (
              <NavLink key={i.to} to={i.to} viewTransition className={({ isActive }) => `inline-flex h-11 items-center whitespace-nowrap px-3 text-[15px] font-medium ${isActive ? 'text-sage-600' : 'text-ink-600 hover:text-ink-900'}`}>{name(i)}</NavLink>
            ))}
            <div className="relative">
              <button type="button" aria-expanded={open === 'more'} onClick={() => setOpen(open === 'more' ? null : 'more')} className={`inline-flex h-11 items-center gap-1 px-3 text-[15px] font-medium ${MORE.some((i) => i.to === pathname) ? 'text-sage-600' : 'text-ink-600 hover:text-ink-900'}`}>
                {t('nav.more')}<ChevronDown className={`h-4 w-4 transition-transform ${open === 'more' ? 'rotate-180' : ''}`} />
              </button>
              {open === 'more' && (
                <ul className="absolute start-0 top-full grid w-[420px] grid-cols-2 border border-ink-100 bg-cream-50 p-2 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.25)]">
                  {MORE.map((i) => (
                    <li key={i.to}><NavLink viewTransition to={i.to} className={({ isActive }) => `flex h-12 items-center gap-3 px-3 text-[15px] hover:bg-ink-50 ${isActive ? 'text-sage-600' : 'text-ink-900'}`}><i.icon className="h-4 w-4 text-ink-500" />{name(i)}</NavLink></li>
                  ))}
                </ul>
              )}
            </div>
          </nav>

          <div className="ms-auto flex flex-none items-center">
            <button type="button" onClick={() => setOpen(open === 'search' ? null : 'search')} aria-expanded={open === 'search'} className={iconButton} aria-label={t('common.searchRecipes')}><Search className="h-5 w-5" strokeWidth={1.8} /></button>
            <button type="button" onClick={() => void surprise()} disabled={loading} className={`${iconButton} max-lg:hidden`} aria-label={t('common.surpriseMe')} title={t('common.surpriseMe')}><Shuffle className="h-5 w-5" strokeWidth={1.8} /></button>
            <button type="button" onClick={toggleTheme} className={`${iconButton} max-lg:hidden`} aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}>{theme === 'dark' ? <Sun className="h-5 w-5" strokeWidth={1.8} /> : <Moon className="h-5 w-5" strokeWidth={1.8} />}</button>
            <Link to="/favorites" className={`${iconButton} relative max-lg:hidden`} aria-label={`${t('nav.favorites')} (${favorites.length})`}>
              <Heart className="h-5 w-5" strokeWidth={1.8} />
              {favorites.length > 0 && <span className="absolute end-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center bg-terracotta-500 px-1 text-[11px] font-semibold text-white">{Math.min(99, favorites.length)}</span>}
            </Link>
            <Link to="/account" className={`${iconButton} max-lg:hidden ${signed ? '!text-sage-600' : ''}`} aria-label={signed ? (ar ? 'حسابي' : 'My account') : (ar ? 'تسجيل الدخول' : 'Sign in')} title={signed ? (ar ? 'حسابي' : 'My account') : (ar ? 'تسجيل الدخول' : 'Sign in')}><UserRound className="h-5 w-5" strokeWidth={1.8} /></Link>
            <button type="button" onClick={toggleLanguage} lang={ar ? 'en' : 'ar'} className={`${iconButton} w-auto px-3 text-[15px] font-medium`}>{ar ? 'English' : 'عربي'}</button>
            <button type="button" onClick={() => setOpen('menu')} className={`${iconButton} lg:hidden`} aria-label={ar ? 'القائمة' : 'Menu'}><Menu className="h-5 w-5" strokeWidth={1.8} /></button>
          </div>
        </div>
        {open === 'search' && (
          <div className="border-t border-ink-100 bg-cream-50">
            <div className="container-wide py-3"><SmartSearchInput value={q} onChange={setQ} autoFocus onClose={() => setOpen(null)} /></div>
          </div>
        )}
      </header>

      {open === 'menu' && (
        <Sheet title={brand} onClose={() => setOpen(null)}>
          <Link to="/account" onClick={() => setOpen(null)} className="mb-2 flex min-h-16 items-center gap-3 border border-ink-200 px-4 py-2">
            <UserRound className={`h-6 w-6 flex-none ${signed ? 'text-sage-600' : 'text-ink-500'}`} strokeWidth={1.7} />
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-semibold">{signed ? <bdi>{person || (ar ? 'حسابي' : 'My account')}</bdi> : ar ? 'تسجيل الدخول' : 'Sign in'}</span>
              <span className="block text-[14px] leading-snug text-ink-500">{signed ? (ar ? 'حسابي' : 'My account') : ar ? 'خطتك ووصفاتك على كل أجهزتك' : 'Your plan and recipes on all your devices'}</span>
            </span>
          </Link>
          <nav aria-label={ar ? 'كل الأقسام' : 'All sections'} className="grid grid-cols-2 gap-x-4">
            {[...MAIN, ...MORE, { to: '/about', en: 'About', ar: 'عن الموقع', icon: Info }].map((i) => (
              <NavLink key={i.to} to={i.to} viewTransition onClick={() => setOpen(null)} className={({ isActive }) => `flex h-14 items-center gap-3 border-b border-ink-100 text-[16px] ${isActive ? 'font-semibold text-sage-600' : 'text-ink-900'}`}><i.icon className="h-5 w-5 flex-none text-ink-500" strokeWidth={1.7} />{name(i)}</NavLink>
            ))}
          </nav>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => { setOpen(null); void surprise(); }} className="btn-outline justify-center"><Shuffle className="h-4 w-4" />{t('common.surpriseMe')}</button>
            <button type="button" onClick={toggleTheme} className="btn-outline justify-center">{theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}{theme === 'dark' ? t('nav.light') : t('nav.dark')}</button>
          </div>
        </Sheet>
      )}

      <nav aria-label={ar ? 'التنقل السريع' : 'Quick navigation'} className="site-tabs fixed inset-x-0 bottom-0 glass z-30 grid grid-cols-5 border-t border-ink-100 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {TABS.map((i) => (
          <NavLink key={i.to} to={i.to} viewTransition end={i.to === '/'} className={({ isActive }) => `flex h-16 flex-col items-center justify-center gap-1 text-[12px] ${isActive ? 'font-semibold text-sage-600' : 'text-ink-500'}`}><i.icon className="h-5 w-5" strokeWidth={1.8} />{name(i)}</NavLink>
        ))}
      </nav>
    </>
  );
}
