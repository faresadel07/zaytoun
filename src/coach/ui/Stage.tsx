import { useMemo } from 'react';
import { Check, X } from 'lucide-react';
import { exercisePhoto } from '../exercises';
import { dayMacros, recipeById, type ScanRow } from '../meals';
import { targetsOf, type CoachState } from '../store';
import { DAYS, goalName, inOrder, useL } from './helpers';
import { SPLIT_NAME, splitOf } from '../splits';

/** x is how far this step has come, from 0 to 1. */
interface Props { s: CoachState; id: string; x: number; tick: number; scan: ScanRow[]; loaded: ReadonlySet<string> }

const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
const part = (x: number, from: number, to: number) => Math.min(1, Math.max(0, (x - from) / (to - from)));

const Big = ({ n, unit, note }: { n: number; unit: string; note: string }) => (
  <div>
    <p className="text-[15px] text-ink-500">{note}</p>
    <p className="mt-1 text-[3.25rem] font-semibold leading-none tabular-nums text-ink-900 md:text-[4rem]">{Math.round(n)}<span className="ms-2 text-[17px] font-medium text-ink-500">{unit}</span></p>
  </div>
);

function Read({ s, x }: Props) {
  const { ar, l } = useL();
  const p = s.profile;
  const chips = [
    p.sex === 'male' ? l('Male', 'ذكر') : l('Female', 'أنثى'), l(`${p.age} years`, `العمر ${p.age}`), l(`${p.heightCm} cm`, `${p.heightCm} سم`), l(`${p.weightKg} kg`, `${p.weightKg} كغ`),
    goalName(p)[ar ? 1 : 0], ...(p.trainDays ? [l(`${p.trainDays} training days`, `أيام التمرين: ${p.trainDays}`), ...(splitOf(p) !== 'auto' ? [SPLIT_NAME[splitOf(p)][ar ? 1 : 0]] : [])] : []), l(`${p.mealsPerDay} meals a day`, `الوجبات في اليوم: ${p.mealsPerDay}`),
  ];
  return <div className="flex flex-wrap content-center gap-2.5">{chips.slice(0, Math.ceil(x * (chips.length + 1))).map((c) => <span key={c} className="pop border border-ink-200 px-4 py-2 text-[17px] font-medium text-ink-900">{c}</span>)}</div>;
}

function Energy({ s, x }: Props) {
  const { l } = useL();
  const p = s.profile;
  const t = targetsOf(s);
  const sum = p.bodyFat ? `370 + 21.6 × ${p.weightKg} × ${(1 - p.bodyFat / 100).toFixed(2)}` : `10 × ${p.weightKg} + 6.25 × ${p.heightCm} − 5 × ${p.age} ${p.sex === 'male' ? '+ 5' : '− 161'}`;
  const typed = sum.slice(0, Math.ceil(part(x, 0, 0.35) * sum.length));
  const moving = x > 0.62;
  return (
    <div className="grid content-center gap-5">
      <p dir="ltr" className="min-h-7 text-[17px] tabular-nums text-ink-700 rtl:text-right">{typed}{x < 0.35 && <span className="caret" />}</p>
      <Big n={moving ? t.bmr + (t.tdee - t.bmr) * ease(part(x, 0.62, 0.9)) : t.bmr * ease(part(x, 0.3, 0.55))} unit={l('kcal', 'سعرة')} note={moving ? (p.trainDays ? l('With your day and training', 'مع حركتك وتمرينك') : l('With your daily movement', 'مع حركة يومك')) : l('Your body at rest', 'جسمك في الراحة')} />
    </div>
  );
}

function Target({ s, x }: Props) {
  const { l } = useL();
  const t = targetsOf(s);
  const k = ease(part(x, 0.35, 0.9));
  const rows: [string, number, number][] = [[l('Protein', 'بروتين'), t.average.protein, 4], [l('Carbs', 'كربوهيدرات'), t.average.carbs, 4], [l('Fat', 'دهون'), t.average.fat, 9]];
  return (
    <div className="grid content-center gap-6">
      <Big n={t.tdee + (t.average.kcal - t.tdee) * ease(part(x, 0, 0.5))} unit={l('kcal', 'سعرة')} note={l('Your day', 'هدف يومك')} />
      <div className="space-y-3">
        {rows.map(([name, g, kcal]) => (
          <div key={name} className="grid grid-cols-[88px_1fr_56px] items-center gap-3 text-[15px]">
            <span className="text-ink-500">{name}</span>
            <span className="h-2 bg-ink-100"><span className="block h-full bg-sage-600" style={{ width: `${((g * kcal) / t.average.kcal) * 100 * k}%` }} /></span>
            <span className="text-end font-semibold tabular-nums">{Math.round(g * k)} {l('g', 'غ')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Search({ x, scan, loaded }: Props) {
  const { ar, l } = useL();
  // Slows down at the end, the way a search settles.
  const n = Math.min(scan.length, Math.round(ease(x / 0.94) * scan.length));
  const seen = scan.slice(0, n);
  const row = scan[Math.max(0, n - 1)];
  const photo = [...seen].reverse().find((r) => loaded.has(r.recipe.image)) ?? row;
  const fits = seen.filter((r) => r.fits).length;
  const show = photo ?? row;
  return (
    <div className="grid content-center gap-4">
      <div className="grid grid-cols-[132px_minmax(0,1fr)] items-center gap-5 md:grid-cols-[190px_minmax(0,1fr)]">
        <div className="relative aspect-square overflow-hidden bg-cream-200">
          <img src={show.recipe.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <span className="scanline absolute inset-x-0 h-[3px] bg-sage-500" />
          <span className={`absolute bottom-0 end-0 grid h-10 w-10 place-items-center text-white ${show.fits ? 'bg-sage-600' : 'bg-terracotta-500'}`}>{show.fits ? <Check className="h-6 w-6" strokeWidth={3} /> : <X className="h-6 w-6" strokeWidth={3} />}</span>
        </div>
        <div className="min-w-0">
          <p className="line-clamp-2 min-h-[3rem] text-[17px] font-semibold leading-6 text-ink-900">{ar ? show.recipe.titleAr : show.recipe.title}</p>
          <p className={`mt-1 min-h-6 text-[15px] font-medium ${show.fits ? 'text-sage-600' : 'text-terracotta-600'}`}>{show.fits ? l('Suits you', 'تناسبك') : show.why ? l(`Has ${show.why[0].toLowerCase()}`, `فيها: ${show.why[1]}`) : l('Does not fit your plan', 'لا تناسب خطتك')}</p>
          <p className="mt-3 text-[14px] tabular-nums text-ink-500">{Math.round(show.recipe.calories)} {l('kcal,', 'سعرة،')} {Math.round(show.recipe.protein)} {l('g protein', 'غ بروتين')}</p>
        </div>
      </div>
      <dl className="grid grid-cols-3 border-y border-ink-100 text-center">
        {([[l('Checked', 'راجعت'), n, 'text-ink-900'], [l('Suit you', 'تناسبك'), fits, 'text-sage-600'], [l('Left out', 'استبعدت'), n - fits, 'text-terracotta-600']] as const).map(([name, v, tone]) => (
          <div key={name} className="py-2.5"><dt className="text-[13px] text-ink-500">{name}</dt><dd className={`text-[1.75rem] font-semibold leading-tight tabular-nums ${tone}`}>{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}

/** Cells fill one by one; the ones being decided flick through what they could be. */
function Cell({ at, i, final, pool, tick, height }: { at: number; i: number; final: string; pool: string[]; tick: number; height?: number }) {
  const set = i < at;
  const trying = !set && i < at + 3 && pool.length > 0;
  return (
    <span className={`relative block overflow-hidden bg-cream-200 ${height ? '' : 'aspect-square'}`} style={{ height }}>
      {(set || trying) && <img src={set ? final : pool[(tick + i * 7) % pool.length]} alt="" className={`absolute inset-0 h-full w-full object-cover ${set ? '' : 'opacity-45'}`} />}
      {i === at - 1 && <span className="settle absolute inset-0 border-2 border-sage-600" />}
    </span>
  );
}

function Meals({ s, x, tick, scan, loaded }: Props) {
  const { ar } = useL();
  const pool = useMemo(() => scan.filter((r) => r.fits && loaded.has(r.recipe.image)).map((r) => r.recipe.image), [scan, loaded]);
  const days = s.week.map((d) => inOrder(d.meals, s.profile.ramadan));
  const rows = Math.max(...days.map((d) => d.length));
  const at = Math.floor((x / 0.92) * (rows * 7 + 1));
  return (
    <div className="grid content-center">
      <div className="mx-auto grid w-full grid-cols-7 gap-1.5" style={{ maxWidth: [430, 430, 430, 430, 350, 290][rows] }}>
        {s.week.map((d) => <span key={d.weekday} className="truncate pb-1 text-center text-[12px] text-ink-500">{ar ? DAYS[d.weekday][1].replace('ال', '') : DAYS[d.weekday][0].slice(0, 3)}</span>)}
        {Array.from({ length: rows }, (_, r) => days.map((d, c) => d[r] && <Cell key={`${r}-${c}`} at={at} i={r * 7 + c} final={recipeById(d[r].recipeId)?.image ?? ''} pool={pool} tick={tick} />))}
      </div>
    </div>
  );
}

function Training({ s, x, tick, loaded }: Props) {
  const { ar } = useL();
  const sessions = s.training.sessions;
  const firsts = sessions.map((_, i) => sessions.slice(0, i).reduce((n, y) => n + y.items.length, 0));
  const all = sessions.flatMap((y) => y.items.map((i) => exercisePhoto(i.id)));
  const pool = all.filter((src) => loaded.has(src));
  const at = Math.floor((x / 0.92) * (all.length + 1));
  const height = Math.min(46, Math.floor(242 / sessions.length) - 8);
  const cols = Math.max(...sessions.map((y) => y.items.length));
  return (
    <div className="grid content-center gap-2">
      {sessions.map((y, r) => (
        <div key={y.weekday} className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2">
          <p className={`truncate text-[14px] transition-opacity ${at >= firsts[r] ? 'font-medium text-ink-900' : 'text-ink-500 opacity-50'}`}>{DAYS[y.weekday][ar ? 1 : 0]}</p>
          <div className="grid max-w-md gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>{y.items.map((i, c) => <Cell key={i.id} height={height} at={at} i={firsts[r] + c} final={exercisePhoto(i.id)} pool={pool} tick={tick} />)}</div>
        </div>
      ))}
    </div>
  );
}

function Checking({ s, x }: Props) {
  const { ar, l } = useL();
  return (
    <div className="grid content-center gap-3">
      {s.week.map((d, i) => {
        const k = ease(part(x, i * 0.09, i * 0.09 + 0.35));
        const kcal = dayMacros(d).kcal;
        return (
          <div key={d.weekday} className="grid grid-cols-[84px_1fr_84px_22px] items-center gap-3 text-[15px]">
            <span className="text-ink-700">{DAYS[d.weekday][ar ? 1 : 0]}</span>
            <span className="h-2 bg-ink-100"><span className="block h-full bg-sage-600" style={{ width: `${Math.min(100, (kcal / d.target.kcal) * 100) * k}%` }} /></span>
            <span className="text-end text-[14px] tabular-nums text-ink-500">{Math.round(kcal * k)} {l('kcal', 'سعرة')}</span>
            <span>{k >= 1 && <Check className="pop h-5 w-5 text-sage-600" strokeWidth={3} />}</span>
          </div>
        );
      })}
    </div>
  );
}

const SCENES = { read: Read, energy: Energy, target: Target, recipes: Search, meals: Meals, training: Training, check: Checking };

/** The picture of the step being worked on. The list under it says the same in words. */
export default function Stage(props: Props) {
  const Scene = SCENES[props.id as keyof typeof SCENES];
  return <div aria-hidden className="grid h-[268px] border-y border-ink-100 py-3 lg:h-[calc(100dvh-300px)] lg:min-h-[290px] lg:border-b-0"><div key={props.id} className="scene grid">{Scene && <Scene {...props} />}</div></div>;
}
