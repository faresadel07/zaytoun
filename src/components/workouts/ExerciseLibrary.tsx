import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { EXERCISE_BY_ID } from '../../coach/exercises';
import { STEPS } from '../../coach/steps';
import ExerciseMotion from '../../coach/ui/ExerciseMotion';
import { useL } from '../../coach/ui/helpers';
import {
  DEFAULT_FILTERS, EQUIPMENT_LABEL_AR, LEVEL_LABEL_AR, MUSCLE_LABEL_AR, computeCounts, exerciseImageUrl, filterExercises, loadExercises, type Exercise, type ExerciseFilters,
} from '../../lib/workout-exercises';
import { fold } from '../../api/match';
import ErrorState from '../ErrorState';
import { Sheet } from '../Sheet';
import { RecipeGridSkeleton } from '../Skeleton';

const PAGE = 24;
const cap = (s: string) => s && s[0].toUpperCase() + s.slice(1);

/** Ours first: they carry an Arabic name and a coaching cue. */
async function load() {
  const all = await loadExercises();
  return [...all.filter((e) => EXERCISE_BY_ID.has(e.id)), ...all.filter((e) => !EXERCISE_BY_ID.has(e.id))];
}

export default function ExerciseLibrary() {
  const { ar, l } = useL();
  const [filters, setFilters] = useState<ExerciseFilters>(DEFAULT_FILTERS);
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<Exercise | null>(null);
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['exercises'], queryFn: load, staleTime: Infinity });

  const muscle = (m: string) => (ar ? MUSCLE_LABEL_AR[m] ?? m : cap(m));
  const tool = (t: string | null) => (t ? (ar ? EQUIPMENT_LABEL_AR[t] ?? t : cap(t)) : '');
  const nameOf = (e: Exercise) => { const own = EXERCISE_BY_ID.get(e.id); return ar && own ? own.ar : e.name; };
  const set = (patch: Partial<ExerciseFilters>) => { setFilters((f) => ({ ...f, ...patch })); setShown(PAGE); };

  if (isLoading) return <RecipeGridSkeleton count={8} />;
  if (isError || !data) return <ErrorState error={error} onRetry={() => refetch()} />;

  const counts = computeCounts(data);
  const words = fold(filters.query).split(' ').filter(Boolean);
  const list = filterExercises(data, { ...filters, query: '' }).filter((e) => {
    const text = fold(`${e.name} ${EXERCISE_BY_ID.get(e.id)?.ar ?? ''} ${e.primaryMuscles.map((m) => MUSCLE_LABEL_AR[m] ?? '').join(' ')}`);
    return words.every((w) => text.includes(w));
  });
  const select = 'h-12 w-full border border-ink-200 bg-cream-50 px-3 text-[15px] text-ink-900';
  const byCount = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const own = open && EXERCISE_BY_ID.get(open.id);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="col-span-2 flex h-12 items-center gap-3 border border-ink-200 px-4 focus-within:border-ink-900 lg:col-span-1">
          <Search className="h-5 w-5 flex-none text-ink-500" />
          <input type="search" value={filters.query} onChange={(e) => set({ query: e.target.value })} aria-label={l('Search exercises', 'ابحث في التمارين')} placeholder={l('Name of an exercise', 'اسم التمرين')} className="h-full w-full bg-transparent text-[16px] focus:outline-none" />
        </label>
        <select className={select} aria-label={l('Muscle', 'العضلة')} value={filters.muscle} onChange={(e) => set({ muscle: e.target.value })}><option value="any">{l('Every muscle', 'كل العضلات')}</option>{byCount(counts.muscles).map((m) => <option key={m} value={m}>{muscle(m)}</option>)}</select>
        <select className={select} aria-label={l('Equipment', 'الأداة')} value={filters.equipment ?? 'any'} onChange={(e) => set({ equipment: e.target.value as ExerciseFilters['equipment'] })}><option value="any">{l('Any equipment', 'كل الأدوات')}</option>{byCount(counts.equipment).map((m) => <option key={m} value={m}>{tool(m)}</option>)}</select>
        <select className={`${select} max-lg:col-span-2`} aria-label={l('Level', 'المستوى')} value={filters.level} onChange={(e) => set({ level: e.target.value as ExerciseFilters['level'] })}><option value="any">{l('Any level', 'كل المستويات')}</option>{(['beginner', 'intermediate', 'expert'] as const).map((v) => <option key={v} value={v}>{ar ? LEVEL_LABEL_AR[v] : cap(v)}</option>)}</select>
      </div>
      <p className="mt-5 text-[15px] text-ink-500" aria-live="polite">{l(`${list.length} exercises`, `${list.length} تمرين`)}</p>

      {list.length === 0 ? (
        <div className="mt-4 border border-ink-100 px-6 py-14 text-center"><h2 className="text-xl font-semibold">{l('No exercise matches that', 'لا يوجد تمرين بهذه المواصفات')}</h2><button type="button" onClick={() => set(DEFAULT_FILTERS)} className="btn-outline mt-5">{l('Clear', 'امسح الكل')}</button></div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {list.slice(0, shown).map((e) => (
            <li key={e.id}>
              <button type="button" onClick={() => setOpen(e)} className="group block w-full text-start">
                <span className="block aspect-[4/3] overflow-hidden bg-white">{e.images[0] && <img src={exerciseImageUrl(e.images[0])} alt="" loading="lazy" className="h-full w-full object-contain" />}</span>
                <span className="mt-2.5 block text-[16px] font-semibold leading-snug group-hover:text-sage-600"><bdi>{nameOf(e)}</bdi></span>
                <span className="mt-1 block text-[14px] text-ink-500">{[muscle(e.primaryMuscles[0] ?? ''), tool(e.equipment)].filter(Boolean).join(ar ? '، ' : ', ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {list.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-outline mx-auto mt-10 flex">{l('Show more', 'اعرض المزيد')}</button>}

      {open && (
        <Sheet title={nameOf(open)} onClose={() => setOpen(null)}>
          {open.images.length > 1 ? <ExerciseMotion id={open.id} fit="object-contain" className="aspect-[3/2] w-full" /> : open.images[0] && <img src={exerciseImageUrl(open.images[0])} alt="" className="aspect-[4/3] w-full bg-white object-contain" />}
          {ar && own && <p className="mt-3 text-[15px] text-ink-500"><bdi>{open.name}</bdi></p>}
          <dl className="mt-4 grid gap-y-1 text-[15px]">
            {([[l('Main muscle', 'العضلة الأساسية'), open.primaryMuscles.map(muscle).join(ar ? '، ' : ', ')], [l('Also works', 'تعمل معها'), open.secondaryMuscles.map(muscle).join(ar ? '، ' : ', ')], [l('Equipment', 'الأداة'), tool(open.equipment)], [l('Level', 'المستوى'), ar ? LEVEL_LABEL_AR[open.level] : cap(open.level)]] as const)
              .filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-4 border-b border-ink-100 py-2.5"><dt className="w-32 flex-none text-ink-500">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
          {own && <p className="mt-5 bg-sage-50 p-4 text-[16px] leading-relaxed">{ar ? own.cueAr : own.cueEn}</p>}
          {ar && own ? (
            <>
              <h3 className="mt-6 text-[17px] font-semibold">طريقة الأداء</h3>
              <ol className="mt-2 list-decimal space-y-2 ps-5 text-[16px] leading-relaxed text-ink-700">{STEPS[own.id]?.[1].map((s) => <li key={s}>{s}</li>)}</ol>
            </>
          ) : (
            <>
              <h3 className="mt-6 text-[17px] font-semibold">{l('How to do it', 'خطوات الأداء (بالإنجليزية)')}</h3>
              <ol dir="ltr" lang="en" className="mt-2 list-decimal space-y-2 ps-5 text-start text-[15px] leading-relaxed text-ink-700">{open.instructions.map((s, i) => <li key={i}>{s}</li>)}</ol>
            </>
          )}
        </Sheet>
      )}
    </div>
  );
}
