import { useNavigate } from 'react-router-dom';
import { PHOTO } from '../coach/outside';
import { isoDay } from '../coach/progress';
import { changeToday, useCoach } from '../coach/store';
import type { PlateFood } from '../../shared/plate';
import { useL } from '../coach/ui/names';
import { total } from './photo';

const tenth = (n: number) => Math.round(n * 10) / 10;

/** Writes the plate into today, and the rest of the day changes around it. */
export default function AddToDay({ foods, part }: { foods: PlateFood[]; part: number }) {
  const s = useCoach();
  const go = useNavigate();
  const { ar, l } = useL();
  if (!s) return null;
  const add = () => {
    const today = isoDay();
    const [kcal, protein, carbs, fat] = total(foods, part);
    const name = [...foods.map((f) => (ar ? f.ar : f.en)).slice(0, 3).join(ar ? '، ' : ', ')].slice(0, 110).join('');
    changeToday(today, new Date().getDay(), { extras: [...(s.extras?.[today] ?? []), { id: PHOTO, n: 1, name, kcal: Math.min(5000, Math.round(kcal)), protein: Math.min(1000, tenth(protein)), carbs: Math.min(1000, tenth(carbs)), fat: Math.min(1000, tenth(fat)) }] });
    void go('/plan');
  };
  return (
    <div>
      <button type="button" onClick={add} className="btn-primary w-full">{l('Add to my day', 'أضفه إلى يومي')}</button>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-500">{l('The amounts of the meals you have left change to make room for it.', 'تتغير كميات وجباتك الباقية لتناسبه.')}</p>
    </div>
  );
}
