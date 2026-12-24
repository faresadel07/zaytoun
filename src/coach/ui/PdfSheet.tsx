import { useEffect, useRef, useState } from 'react';
import { Check, Download, Share } from 'lucide-react';
import { Sheet } from '../../components/Sheet';
import { drawPage } from '../pdf/canvas';
import type { Part } from '../pdf/document';
import type { PlanFile } from '../pdf/make';
import { A4 } from '../pdf/page';
import type { CoachState } from '../store';
import { useL } from './helpers';
import { Segments } from './parts';

function Page({ plan, n, label }: { plan: PlanFile; n: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    // Only pages near the screen are drawn: a plan with recipes has more than twenty.
    const watch = new IntersectionObserver((seen) => {
      if (!seen.some((x) => x.isIntersecting)) return;
      watch.disconnect();
      drawPage(c, plan.pages[n], plan.pictures, c.clientWidth * Math.min(3, window.devicePixelRatio || 1));
    }, { rootMargin: '400px' });
    watch.observe(c);
    return () => watch.disconnect();
  }, [plan, n]);
  return <canvas ref={ref} role="img" aria-label={label} style={{ aspectRatio: `${A4.w} / ${A4.h}` }} className="block w-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2),0_16px_32px_-16px_rgba(0,0,0,0.35)]" />;
}

export default function PdfSheet({ s, onClose }: { s: CoachState; onClose: () => void }) {
  const { ar, l } = useL();
  const [lang, setLang] = useState<'ar' | 'en'>(ar ? 'ar' : 'en');
  const [parts, setParts] = useState<Part[]>(['meals', 'training', 'shopping']);
  const [plan, setPlan] = useState<PlanFile | null>(null);
  /** What the pages on screen were made for: they are out of date while a new language or content is laid out. */
  const [madeFor, setMadeFor] = useState('');
  const choice = `${lang} ${parts.join()}`;
  const current = madeFor === choice;
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const canShare = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] });

  useEffect(() => {
    let live = true;
    // The sheet finishes sliding in before the heavy work starts.
    const id = window.setTimeout(async () => {
      try {
        const { makePlan, addPictures } = await import('../pdf/make');
        const text = await makePlan(s, { ar: lang === 'ar', parts });
        if (!live) return;
        setPlan(text); setMadeFor(`${lang} ${parts.join()}`);
        const full = await addPictures(text);
        if (live) setPlan(full);
      } catch { if (live) setFailed(true); }
    }, 380);
    return () => { live = false; window.clearTimeout(id); };
  }, [s, lang, parts]);

  const options: [Part, string][] = [
    ['meals', l('Meals by day', 'الوجبات يومًا بيوم')], ...(s.training.sessions.length ? [['training', l('Training', 'التمرين')] as [Part, string]] : []),
    ['shopping', l('Shopping list', 'قائمة التسوق')], ['recipes', l('How to cook', 'طريقة التحضير')],
  ];
  const change = (fn: () => void) => { setSaved(false); setFailed(false); fn(); };

  async function make(share: boolean) {
    if (!plan || !current) return;
    setSaving(true); setFailed(false);
    try {
      const { addPictures, toFile } = await import('../pdf/make');
      const file = await toFile(await addPictures(plan));
      if (share) await navigator.share({ files: [file] });
      else {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url; a.download = file.name;
        document.body.append(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setSaved(true);
      }
    } catch (e) {
      // Closing the share menu is not a failure.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setFailed(true);
    } finally { setSaving(false); }
  }

  return (
    <Sheet title={l('Your plan as a file', 'خطتك في ملف')} onClose={onClose} wide>
      <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)] md:gap-8">
        <div className="space-y-6">
          <Segments label={l('File language', 'لغة الملف')} value={lang} onChange={(v) => change(() => setLang(v))} options={[{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }]} />
          <fieldset>
            <legend className="mb-1 text-[15px] font-semibold">{l('What goes in it', 'محتوى الملف')}</legend>
            {options.map(([id, name]) => {
              const on = parts.includes(id);
              return (
                <button key={id} type="button" role="checkbox" aria-checked={on} onClick={() => change(() => setParts(on ? parts.filter((x) => x !== id) : [...parts, id]))} className="flex h-12 w-full items-center justify-between border-b border-ink-100 text-start text-[16px]">
                  {name}<span aria-hidden className={`grid h-6 w-6 place-items-center border ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-300'}`}>{on && <Check className="pop h-4 w-4" strokeWidth={3} />}</span>
                </button>
              );
            })}
          </fieldset>
        </div>
        <div className="-mx-5 min-w-0 bg-cream-100 md:mx-0">
          <div className="hide-scrollbar flex min-h-[320px] snap-x snap-mandatory gap-5 overflow-x-auto px-[14%] py-6 md:px-[18%]" aria-busy={!plan} tabIndex={0} role="group" aria-label={l('Preview', 'معاينة')}>
            {plan ? plan.pages.map((_, n) => (
              <div key={n} className="w-full flex-none snap-center"><Page plan={plan} n={n} label={l(`Page ${n + 1} of ${plan.pages.length}`, `الصفحة ${n + 1} من ${plan.pages.length}`)} /></div>
            )) : <div className="w-full flex-none animate-pulse bg-cream-50" style={{ aspectRatio: `${A4.w} / ${A4.h}` }} />}
          </div>
          <p className="pb-4 text-center text-[14px] tabular-nums text-ink-500">{plan ? l(`${plan.pages.length} A4 pages, ready to print`, `${plan.pages.length} صفحات بقياس A4، جاهزة للطباعة`.replace(/^(\d{2,}) صفحات/, '$1 صفحة')) : l('Preparing the pages', 'نجهّز الصفحات')}</p>
        </div>
      </div>
      <p role="status" className="mt-4 min-h-[22px] text-center text-[15px] text-ink-600">{failed ? l('The file could not be made. Check your connection and try again.', 'تعذر تجهيز الملف. تأكد من اتصالك وحاول مرة أخرى.') : saved ? l('Saved to your downloads.', 'حُفظ الملف في التنزيلات.') : ''}</p>
      <div className="glass sticky bottom-0 -mx-5 -mb-[calc(2.5rem+env(safe-area-inset-bottom))] flex gap-3 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
        <button type="button" disabled={!current || saving} onClick={() => void make(false)} className="flex h-[52px] flex-1 items-center justify-center gap-2 bg-sage-600 text-[16px] font-semibold text-white hover:bg-sage-700 disabled:opacity-60"><Download className="h-5 w-5" />{saving ? l('Making the file', 'نجهّز الملف') : l('Download', 'نزّل الملف')}</button>
        {canShare && <button type="button" disabled={!current || saving} onClick={() => void make(true)} className="flex h-[52px] items-center gap-2 border border-ink-200 px-5 text-[16px] font-medium disabled:opacity-60"><Share className="h-5 w-5" />{l('Share', 'شارك')}</button>}
      </div>
    </Sheet>
  );
}
