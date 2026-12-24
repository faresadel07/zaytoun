import { exercisePhoto } from '../exercises';

/** The move itself: its first and last position, shown in turn. */
export default function ExerciseMotion({ id, className = '', fit = 'object-cover' }: { id: string; className?: string; fit?: 'object-cover' | 'object-contain' }) {
  return (
    <span className={`relative block overflow-hidden ${fit === 'object-contain' ? 'bg-white' : 'bg-cream-200'} ${className}`}>
      <img src={exercisePhoto(id)} alt="" loading="lazy" className={`absolute inset-0 h-full w-full ${fit}`} />
      <img src={exercisePhoto(id, 1)} alt="" loading="lazy" className={`coach-frame absolute inset-0 h-full w-full ${fit}`} />
    </span>
  );
}
