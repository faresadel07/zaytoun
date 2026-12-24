import { Sheet, useDismiss } from '../../components/Sheet';
import { exercisePhoto } from '../exercises';
import { replaceExercise, type CoachState } from '../store';
import { exerciseSwaps, type Session } from '../training';
import { useL } from './helpers';

interface Props { s: CoachState; session: Session; id: string; onClose: () => void }

export default function ExerciseSwap(props: Props) {
  const { l } = useL();
  return <Sheet title={l('Swap this exercise', 'بدّل هذا التمرين')} onClose={props.onClose}><Choices {...props} /></Sheet>;
}

function Choices({ s, session, id, onClose }: Props) {
  const { ar, l } = useL();
  const dismiss = useDismiss();
  const list = exerciseSwaps(s.profile, session, id);
  if (!list.length) return <p className="text-ink-600">{l('This is the only move that suits your equipment and limits.', 'هذا هو التمرين الوحيد المناسب لأدواتك وحالتك.')}</p>;
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {list.map((x) => (
        <li key={x.id}><button type="button" onClick={() => dismiss(() => { replaceExercise(session.weekday, id, x.id); onClose(); })} className="block w-full text-start">
          <img src={exercisePhoto(x.id)} alt="" loading="lazy" className="aspect-[4/3] w-full bg-white object-cover" />
          <span className="mt-2 block text-[15px] font-semibold leading-snug">{ar ? x.ar : x.en}</span>
        </button></li>
      ))}
    </ul>
  );
}
