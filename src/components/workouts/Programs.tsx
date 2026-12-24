import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { useL } from '../../coach/ui/helpers';
import { GOAL_LABEL_AR, GOAL_LABEL_EN, LEVEL_LABEL_AR, LEVEL_LABEL_EN, WORKOUT_PROGRAMS, type ProgramLevel, type WorkoutProgram } from '../../data/workout-programs';
import { Sheet } from '../Sheet';

const LEVELS: ProgramLevel[] = ['beginner', 'intermediate', 'advanced'];

export default function Programs() {
  const { ar, l } = useL();
  const [level, setLevel] = useState<ProgramLevel | null>(null);
  const [open, setOpen] = useState<WorkoutProgram | null>(null);
  const [pdf, setPdf] = useState<'idle' | 'busy' | 'failed'>('idle');
  const list = WORKOUT_PROGRAMS.filter((p) => !level || p.level === level);
  const facts = (p: WorkoutProgram) => [ar ? LEVEL_LABEL_AR[p.level] : LEVEL_LABEL_EN[p.level], ar ? GOAL_LABEL_AR[p.goal] : GOAL_LABEL_EN[p.goal], l(`${p.daysPerWeek} days a week`, `${p.daysPerWeek} أيام في الأسبوع`)].join(ar ? '، ' : ', ');

  const download = async (p: WorkoutProgram) => {
    setPdf('busy');
    try {
      const { exportWorkoutProgramPDF } = await import('../../lib/workout-pdf');
      await exportWorkoutProgramPDF(p, ar ? 'ar' : 'en');
      setPdf('idle');
    } catch { setPdf('failed'); }
  };

  return (
    <div>
      <p className="max-w-[65ch] text-[16px] leading-relaxed text-ink-600">{l('Well known public programs, summarised with credit to their authors. They are the same for everyone; the training in My plan is built around your days, equipment and injuries.', 'برامج معروفة نشرها أصحابها، ملخصة مع ذكرهم. هي واحدة للجميع، أما التمرين في خطتي فيبنى على أيامك وأدواتك وإصاباتك.')}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {LEVELS.map((v) => <button key={v} type="button" aria-pressed={level === v} onClick={() => setLevel(level === v ? null : v)} className={`h-11 border px-4 text-[15px] ${level === v ? 'border-sage-600 bg-sage-600 font-medium text-white' : 'border-ink-200 text-ink-700 hover:border-ink-900'}`}>{ar ? LEVEL_LABEL_AR[v] : LEVEL_LABEL_EN[v]}</button>)}
      </div>
      <ul className="mt-6 grid gap-x-10 lg:grid-cols-2">
        {list.map((p) => (
          <li key={p.id} className="border-t border-ink-100">
            <button type="button" onClick={() => { setPdf('idle'); setOpen(p); }} className="group block w-full py-5 text-start">
              <span className="block text-[18px] font-semibold group-hover:text-sage-600">{ar ? p.nameAr : p.name}</span>
              <span className="mt-1 block text-[14px] text-ink-500">{facts(p)}. <bdi>{p.author}</bdi></span>
              <span className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-ink-600">{ar ? p.blurbAr : p.blurb}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <Sheet title={ar ? open.nameAr : open.name} onClose={() => setOpen(null)}>
          <p className="text-[15px] text-ink-500">{facts(open)}. {open.authorUrl ? <a href={open.authorUrl} target="_blank" rel="noopener noreferrer" className="text-sage-600 underline underline-offset-4"><bdi>{open.author}</bdi></a> : <bdi>{open.author}</bdi>}</p>
          <p className="mt-3 text-[16px] leading-relaxed">{ar ? open.blurbAr : open.blurb}</p>
          <button type="button" onClick={() => void download(open)} disabled={pdf === 'busy'} className="btn-primary mt-5 disabled:opacity-60">{pdf === 'busy' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}{l('Download PDF', 'حمّل بصيغة PDF')}</button>
          {pdf === 'failed' && <p role="alert" className="mt-2 text-[15px] text-terracotta-600">{l('The file could not be made. Please try again.', 'تعذر إنشاء الملف، حاول مرة أخرى.')}</p>}
          <h3 className="mt-7 text-[17px] font-semibold">{l('How to progress', 'كيف تتقدم')}</h3>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-700">{ar ? open.progressionAr : open.progression}</p>
          {open.days.map((d) => (
            <section key={d.name} className="mt-7">
              <h3 className="text-[17px] font-semibold">{ar ? d.nameAr : d.name}</h3>
              <ul className="mt-2">
                {d.exercises.map((e, i) => (
                  <li key={i} className="border-t border-ink-100 py-3">
                    <p className="flex justify-between gap-4 text-[16px] font-medium"><span>{ar ? e.nameAr : e.name}</span><span dir="ltr" className="flex-none tabular-nums">{e.sets} × {e.reps}</span></p>
                    <p className="mt-0.5 text-[14px] text-ink-500">{l(`Rest ${e.rest}, effort ${e.rpe} of 10`, `راحة ${e.restAr}، الجهد ${e.rpe} من 10`)}{(ar ? e.notesAr : e.notes) && `. ${ar ? e.notesAr : e.notes}`}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Sheet>
      )}
    </div>
  );
}
