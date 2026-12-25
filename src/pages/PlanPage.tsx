import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, Dumbbell, LineChart, Settings2, ShoppingBasket, Sun } from 'lucide-react';
import Building from '../coach/ui/Building';
import Onboarding from '../coach/ui/Onboarding';
import Review from '../coach/ui/Review';
import ProgressTab from '../coach/ui/ProgressTab';
import Science from '../coach/ui/Science';
import ShoppingTab from '../coach/ui/ShoppingTab';
import TodayTab from '../coach/ui/TodayTab';
import TrainingTab from '../coach/ui/TrainingTab';
import WeekTab from '../coach/ui/WeekTab';
import { DAYS, goalName, useL } from '../coach/ui/helpers';
import { targetsOf, useCoach } from '../coach/store';
import { useAccount } from '../account/state';

const PdfSheet = lazy(() => import('../coach/ui/PdfSheet'));

const TABS = ['today', 'week', 'training', 'shopping', 'progress'] as const;
type Tab = (typeof TABS)[number];

export default function PlanPage() {
  const s = useCoach();
  const { ar, l } = useL();
  const [params, setParams] = useSearchParams();
  const account = useAccount();
  const [editing, setEditing] = useState(false);
  const [building, setBuilding] = useState(false);
  const [file, setFile] = useState(false);
  const built = useCallback(() => { setBuilding(false); window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  /** /plan?new=1 asks everything again, even when there is a plan. */
  const fresh = params.get('new') === '1';
  const wanted = params.get('tab') as Tab | null;
  const now = new Date();
  const tab: Tab = wanted && TABS.includes(wanted) ? wanted : 'today';
  const go = (t: Tab, replace = true) => { setParams(t === 'today' ? {} : { tab: t }, { replace }); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const review = () => { setParams({ tab: 'review' }); window.scrollTo({ top: 0, behavior: 'instant' }); };

  useEffect(() => { document.title = l('My plan | Zaytoun', 'خطتي | زيتون'); }, [l]);

  // The page has its own bottom bar, so the site's bar steps aside.
  useEffect(() => { document.body.classList.add('in-plan'); return () => document.body.classList.remove('in-plan'); }, []);

  // A new device of someone with an account: their plan may be on its way.
  if (!s && account.signed && account.status === 'loading') return <p role="status" className="grid min-h-[70dvh] place-items-center text-[17px] text-ink-600">{l('Getting your plan', 'نحضر خطتك')}</p>;
  if (!s || editing || fresh) return (
    <Onboarding key={fresh ? 'new' : 'edit'} initial={fresh ? undefined : s?.profile} onDone={() => { setEditing(false); setBuilding(true); review(); }}
      onCancel={s ? () => { setEditing(false); if (fresh) setParams({}, { replace: true }); } : undefined} />
  );
  if (building) return <Building s={s} onDone={built} />;

  const pdf = file && <Suspense fallback={null}><PdfSheet s={s} onClose={() => setFile(false)} /></Suspense>;
  if (params.get('tab') === 'review') return <><Review s={s} onStart={() => go('today', false)} onFile={() => setFile(true)} onReplay={() => { setBuilding(true); window.scrollTo({ top: 0, behavior: 'instant' }); }} />{pdf}</>;

  const items: [Tab, string, typeof Sun][] = [
    ['today', l('Today', 'اليوم'), Sun], ['week', l('Week', 'الأسبوع'), CalendarDays], ['training', l('Training', 'التمرين'), Dumbbell],
    ['shopping', l('Shopping', 'التسوق'), ShoppingBasket], ['progress', l('Progress', 'التقدم'), LineChart],
  ];
  return (
    <>
      <div className="coach-screen container-wide pb-28 pt-6 md:pt-10">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-ink-900 md:text-4xl">{tab === 'today' ? `${DAYS[now.getDay()][ar ? 1 : 0]} ${now.getDate()}/${now.getMonth() + 1}` : items.find((i) => i[0] === tab)?.[1]}</h1>
            <p className="mt-1 text-[15px] text-ink-500">{goalName(targetsOf(s))[ar ? 1 : 0]}</p>
          </div>
          <button type="button" onClick={() => setEditing(true)} className="inline-flex h-11 flex-none items-center gap-2 border border-ink-200 px-4 text-[15px] font-medium hover:border-ink-900"><Settings2 className="h-4 w-4" />{l('Edit', 'عدّل')}</button>
        </div>
        <nav aria-label={l('Plan sections', 'أقسام الخطة')} className="glass fixed inset-x-0 bottom-0 z-30 border-t border-ink-100 pb-[env(safe-area-inset-bottom)] md:static md:mb-8 md:border-b md:border-t-0 md:pb-0">
          <div className="grid grid-cols-5 md:flex md:gap-8">
            {items.map(([id, name, Icon]) => (
              <button key={id} type="button" aria-current={id === tab ? 'page' : undefined} onClick={() => go(id)}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[12px] md:h-12 md:flex-row md:gap-2 md:border-b-2 md:text-[15px] ${id === tab ? 'font-semibold text-sage-600 md:border-sage-600' : 'text-ink-500 hover:text-ink-900 md:border-transparent'}`}>
                <Icon className="h-5 w-5 md:h-4 md:w-4" strokeWidth={id === tab ? 2.2 : 1.7} />{name}
              </button>
            ))}
          </div>
        </nav>
        {tab === 'today' && <TodayTab s={s} onTraining={() => go('training')} />}
        {tab === 'week' && <WeekTab s={s} onReview={review} onFile={() => setFile(true)} />}
        {tab === 'training' && <TrainingTab s={s} />}
        {tab === 'shopping' && <ShoppingTab s={s} />}
        {tab === 'progress' && <ProgressTab s={s} />}
        <Science s={s} />
      </div>
      {pdf}
    </>
  );
}
