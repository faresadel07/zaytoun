import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Download, Share } from 'lucide-react';
import { drawPage } from '../coach/pdf/canvas';
import type { PdfFile } from '../coach/pdf/make';
import { A4 } from '../coach/pdf/page';
import { Segments } from '../coach/ui/parts';
import { useL } from '../coach/ui/helpers';
import { Sheet } from './Sheet';

export type FileLang = 'ar' | 'en';

function Page({ file, n, label }: { file: PdfFile; n: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    // Only pages near the screen are drawn: a plan with recipes has more than twenty.
    const watch = new IntersectionObserver((seen) => {
      if (!seen.some((x) => x.isIntersecting)) return;
      watch.disconnect();
      drawPage(c, file.pages[n], file.pictures, c.clientWidth * Math.min(3, window.devicePixelRatio || 1));
    }, { rootMargin: '400px' });
    watch.observe(c);
    return () => watch.disconnect();
  }, [file, n]);
  return <canvas ref={ref} role="img" aria-label={label} style={{ aspectRatio: `${A4.w} / ${A4.h}` }} className="block w-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2),0_16px_32px_-16px_rgba(0,0,0,0.35)]" />;
}

interface Props {
  title: string;
  /** Changes when `make` would give a different file. */
  version: string;
  /** Lays the file out. `show` may be called earlier with pages that still wait for their photos. */
  make: (lang: FileLang, show: (file: PdfFile) => void) => Promise<PdfFile>;
  onClose: () => void;
  /** Languages the content exists in. */
  langs?: FileLang[];
  children?: ReactNode;
}

/** Preview of a PDF, with its language, a download and the share menu of the phone. */
export default function FileSheet({ title, version, make, onClose, langs = ['ar', 'en'], children }: Props) {
  const { ar, l } = useL();
  const wanted: FileLang = ar ? 'ar' : 'en';
  const [lang, setLang] = useState<FileLang>(langs.includes(wanted) ? wanted : langs[0]);
  const [file, setFile] = useState<PdfFile | null>(null);
  /** What the pages on screen were made for: they are out of date while a new language or content is laid out. */
  const [madeFor, setMadeFor] = useState('');
  const choice = `${lang} ${version}`;
  const [saving, setSaving] = useState(false);
  /** Messages belong to the choice they were made for, so they leave when it changes. */
  const [said, setSaid] = useState<{ choice: string; ok: boolean } | null>(null);
  const canShare = typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['x'], 'x.pdf', { type: 'application/pdf' })] });

  const latest = useRef(make);
  useEffect(() => { latest.current = make; });
  useEffect(() => {
    let live = true;
    const show = (f: PdfFile) => { if (live) { setFile(f); setMadeFor(choice); } };
    // The sheet finishes sliding in before the heavy work starts.
    const id = window.setTimeout(() => { latest.current(lang, show).then(show, () => { if (live) setSaid({ choice, ok: false }); }); }, 380);
    return () => { live = false; window.clearTimeout(id); };
  }, [lang, choice]);

  async function save(share: boolean) {
    if (!file || madeFor !== choice) return;
    setSaving(true); setSaid(null);
    try {
      const { addPictures, toFile } = await import('../coach/pdf/make');
      const out = await toFile(await addPictures(file));
      if (share) await navigator.share({ files: [out] });
      else {
        const url = URL.createObjectURL(out);
        const a = document.createElement('a');
        a.href = url; a.download = out.name;
        document.body.append(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setSaid({ choice, ok: true });
      }
    } catch (e) {
      // Closing the share menu is not a failure.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setSaid({ choice, ok: false });
    } finally { setSaving(false); }
  }

  const ready = file !== null && madeFor === choice;
  const count = file?.pages.length ?? 0;
  const pagesAr = count === 1 ? 'صفحة واحدة' : count === 2 ? 'صفحتان' : count <= 10 ? `${count} صفحات` : `${count} صفحة`;
  const message = said?.choice !== choice ? '' : said.ok ? l('Saved to your downloads.', 'حُفظ الملف في التنزيلات.') : l('The file could not be made. Check your connection and try again.', 'تعذر تجهيز الملف. تأكد من اتصالك وحاول مرة أخرى.');
  return (
    <Sheet title={title} onClose={onClose} wide>
      <div className="grid gap-6 md:grid-cols-[260px_minmax(0,1fr)] md:gap-8">
        <div className="space-y-6">
          {langs.length > 1 && <Segments label={l('File language', 'لغة الملف')} value={lang} onChange={setLang} options={[{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }]} />}
          {children}
        </div>
        <div className="-mx-5 min-w-0 bg-cream-100 md:mx-0">
          <div className="hide-scrollbar flex min-h-[320px] snap-x snap-mandatory gap-5 overflow-x-auto px-[14%] py-6 md:px-[18%]" aria-busy={!ready} tabIndex={0} role="group" aria-label={l('Preview', 'معاينة')}>
            {file ? file.pages.map((_, n) => (
              <div key={n} className="w-full flex-none snap-center"><Page file={file} n={n} label={l(`Page ${n + 1} of ${count}`, `الصفحة ${n + 1} من ${count}`)} /></div>
            )) : <div className="w-full flex-none animate-pulse bg-cream-50" style={{ aspectRatio: `${A4.w} / ${A4.h}` }} />}
          </div>
          <p className="pb-4 text-center text-[14px] tabular-nums text-ink-500">{file ? l(`${count} A4 ${count === 1 ? 'page' : 'pages'}, ready to print`, `${pagesAr} بقياس A4، للطباعة أو الحفظ`) : l('Preparing the pages', 'نجهّز الصفحات')}</p>
        </div>
      </div>
      <p role="status" className="mt-4 min-h-[22px] text-center text-[15px] text-ink-600">{message}</p>
      <div className="glass sticky bottom-0 -mx-5 -mb-[calc(2.5rem+env(safe-area-inset-bottom))] flex gap-3 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3">
        <button type="button" disabled={!ready || saving} onClick={() => void save(false)} className="flex h-[52px] flex-1 items-center justify-center gap-2 bg-sage-600 text-[16px] font-semibold text-white hover:bg-sage-700 disabled:opacity-60"><Download className="h-5 w-5" />{saving ? l('Making the file', 'نجهّز الملف') : l('Download', 'نزّل الملف')}</button>
        {canShare && <button type="button" disabled={!ready || saving} onClick={() => void save(true)} className="flex h-[52px] items-center gap-2 border border-ink-200 px-5 text-[16px] font-medium disabled:opacity-60"><Share className="h-5 w-5" />{l('Share', 'شارك')}</button>}
      </div>
    </Sheet>
  );
}
