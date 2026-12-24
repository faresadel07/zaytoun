import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useL } from '../coach/ui/helpers';
import Coaches from '../components/workouts/Coaches';
import ExerciseLibrary from '../components/workouts/ExerciseLibrary';
import Programs from '../components/workouts/Programs';

type Tab = 'library' | 'programs' | 'videos';
/** Links shared before the page had tabs. */
const OLD_LINKS: Record<string, Tab> = { '#programs': 'programs', '#nippard': 'videos', '#coaches': 'videos' };

export default function WorkoutLibraryPage() {
  const { l } = useL();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const tabs: [Tab, string][] = [['library', l('Exercises', 'التمارين')], ['programs', l('Ready programs', 'برامج جاهزة')], ['videos', l('Videos and coaches', 'فيديوهات ومدربون')]];
  const tab = tabs.find((t) => t[0] === params.get('tab'))?.[0] ?? OLD_LINKS[hash] ?? 'library';

  useEffect(() => { document.title = l('Exercises | Zaytoun', 'التمارين | زيتون'); });

  return (
    <div className="container-wide pb-16 pt-6 md:pt-10">
      <h1 className="text-3xl font-semibold md:text-4xl">{l('Exercises', 'التمارين')}</h1>
      <Link to="/plan?tab=training" className="mt-5 flex items-center justify-between gap-5 bg-sage-600 p-5 text-white hover:bg-sage-700">
        <span><span className="block text-lg font-semibold">{l('Want a schedule made for you?', 'تريد جدولًا على مقاسك؟')}</span><span className="mt-0.5 block text-[15px] leading-relaxed">{l('It picks the exercises, sets and rest from your days and equipment, and tells you when to add weight.', 'يختار التمارين والمجموعات والراحة حسب أيامك وأدواتك، ويخبرك متى تزيد الوزن.')}</span></span>
        <ArrowRight className="rtl-flip h-5 w-5 flex-none" />
      </Link>
      <div className="hide-scrollbar -mx-5 mb-6 mt-6 flex gap-7 overflow-x-auto border-b border-ink-100 px-5 sm:mx-0 sm:px-0">
        {tabs.map(([id, name]) => <button key={id} type="button" aria-current={id === tab ? 'page' : undefined} onClick={() => setParams(id === 'library' ? {} : { tab: id }, { replace: true, preventScrollReset: true })} className={`h-12 flex-none whitespace-nowrap border-b-2 text-[16px] ${id === tab ? 'border-sage-600 font-semibold text-sage-600' : 'border-transparent text-ink-600 hover:text-ink-900'}`}>{name}</button>)}
      </div>
      {tab === 'library' && <ExerciseLibrary />}
      {tab === 'programs' && <Programs />}
      {tab === 'videos' && <Coaches />}
    </div>
  );
}
