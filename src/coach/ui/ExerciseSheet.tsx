import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Sheet, useDismiss } from '../../components/Sheet';
import { EXERCISE_BY_ID, MUSCLES, type Exercise, type Muscle } from '../exercises';
import { STEPS } from '../steps';
import { replaceExercise, type CoachState } from '../store';
import { exerciseSwaps, type Session } from '../training';
import ExerciseMotion from './ExerciseMotion';
import { useL } from './helpers';

export type ExerciseView = 'how' | 'swap';
interface Props { s: CoachState; session: Session; id: string; view: ExerciseView; onClose: () => void }

/** One exercise: how to do it, or what to do in its place. */
export default function ExerciseSheet({ s, session, id, view, onClose }: Props) {
  const { ar, l } = useL();
  const [now, setNow] = useState(view);
  const e = EXERCISE_BY_ID.get(id);
  if (!e) return null;
  return (
    <Sheet title={now === 'swap' ? l('Swap this exercise', 'بدّل هذا التمرين') : ar ? e.ar : e.en} onClose={onClose}>
      {now === 'swap' ? <Choices s={s} session={session} id={id} onClose={onClose} /> : (
        <>
          <How e={e} />
          <button type="button" onClick={() => setNow('swap')} className="mt-7 flex h-12 w-full items-center justify-center gap-2 border border-ink-200 text-[16px] font-medium hover:border-ink-900"><RefreshCw className="h-4 w-4" />{l('Swap this exercise', 'بدّل هذا التمرين')}</button>
        </>
      )}
    </Sheet>
  );
}

function How({ e }: { e: Exercise }) {
  const { ar, l } = useL();
  const names = (list: Muscle[]) => list.map((m) => MUSCLES[m][ar ? 1 : 0]).join(ar ? '، ' : ', ');
  return (
    <>
      <ExerciseMotion id={e.id} fit="object-contain" className="aspect-[3/2] w-full" />
      <p className="mt-4 text-[15px] leading-relaxed text-ink-500">
        {l('Works: ', 'يعمل على: ')}{names(e.main)}{e.also.length > 0 && <>{l('. Helped by: ', '. وتساعد: ')}{names(e.also)}</>}
      </p>
      <h3 className="mt-5 text-[17px] font-semibold">{l('How to do it', 'طريقة الأداء')}</h3>
      <ol className="mt-2 list-decimal space-y-2 ps-5 text-[16px] leading-relaxed text-ink-700">{STEPS[e.id]?.[ar ? 1 : 0].map((x) => <li key={x}>{x}</li>)}</ol>
      <p className="mt-5 bg-sage-50 p-4 text-[16px] leading-relaxed">{ar ? e.cueAr : e.cueEn}</p>
    </>
  );
}

function Choices({ s, session, id, onClose }: Omit<Props, 'view'>) {
  const { ar, l } = useL();
  const dismiss = useDismiss();
  const list = exerciseSwaps(s.profile, session, id);
  if (!list.length) return <p className="text-ink-600">{l('This is the only move that suits your equipment and limits.', 'هذا هو التمرين الوحيد المناسب لأدواتك وحالتك.')}</p>;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {list.map((x) => (
        <li key={x.id}><button type="button" onClick={() => dismiss(() => { replaceExercise(session.weekday, id, x.id); onClose(); })} className="block w-full text-start">
          <ExerciseMotion id={x.id} className="aspect-[4/3] w-full" />
          <span className="mt-2 block text-[15px] font-semibold leading-snug">{ar ? x.ar : x.en}</span>
          <span className="mt-1 block text-[14px] leading-snug text-ink-500">{ar ? x.cueAr : x.cueEn}</span>
        </button></li>
      ))}
    </ul>
  );
}
