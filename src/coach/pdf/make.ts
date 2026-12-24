/** Loads what a plan file needs and builds it. Downloaded only when someone opens the file sheet. */
import fontkit from '@pdf-lib/fontkit';
import type { CoachState } from '../store';
import { layoutPlan, type Part } from './document';
import arBold from './fonts/plex-ar-SemiBold.ttf?url';
import arRegular from './fonts/plex-ar-Regular.ttf?url';
import enBold from './fonts/inter-600.woff?url';
import enRegular from './fonts/inter-400.woff?url';
import type { Fonts, Op, Weight } from './page';
import { writePdf } from './write';

export interface PlanFile { pages: Op[][]; pictures: Map<string, HTMLCanvasElement>; ar: boolean }

const bytes = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Could not load ${url}`);
  return new Uint8Array(await r.arrayBuffer());
};
interface Loaded { files: Record<Weight, Uint8Array>; fonts: Fonts }
const loading: Partial<Record<'ar' | 'en', Promise<Loaded>>> = {};
function loadFonts(ar: boolean): Promise<Loaded> {
  const id = ar ? 'ar' : 'en';
  return (loading[id] ??= (async () => {
    const [regular, bold] = await Promise.all([bytes(ar ? arRegular : enRegular), bytes(ar ? arBold : enBold)]);
    return { files: { regular, bold }, fonts: { regular: fontkit.create(regular), bold: fontkit.create(bold) } };
  })().catch((e) => { delete loading[id]; throw e; }));
}

/** 288 dots per inch: sharp in print, small in the file. */
const SHARP = 4;
/** One slow photo must not hold back the whole file: after this many milliseconds it goes without it. */
const PATIENCE = 8000;
const cuts = new Map<string, Promise<HTMLCanvasElement | null>>();
function cut(op: Extract<Op, { kind: 'image' }>): Promise<HTMLCanvasElement | null> {
  const w = Math.round(op.w * SHARP); const h = Math.round(op.h * SHARP);
  const id = `${w}x${h} ${op.src}`;
  let job = cuts.get(id);
  if (!job) {
    job = (async () => {
      try {
        const url = new URL(op.src, location.href);
        // The page may have cached this photo without permission to read it back, so ask under another address.
        if (url.origin !== location.origin) url.searchParams.set('for', 'pdf');
        const r = await fetch(url, { mode: 'cors', signal: AbortSignal.timeout(PATIENCE) });
        if (!r.ok) throw new Error(`No photo at ${url}`);
        const photo = await createImageBitmap(await r.blob());
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const c = canvas.getContext('2d');
        if (!c) return null;
        const k = Math.max(w / photo.width, h / photo.height);
        c.imageSmoothingQuality = 'high';
        c.drawImage(photo, (w - photo.width * k) / 2, (h - photo.height * k) / 2, photo.width * k, photo.height * k);
        photo.close();
        return canvas;
      } catch { cuts.delete(id); return null; }
    })();
    cuts.set(id, job);
  }
  return job;
}

export async function makePlan(s: CoachState, o: { ar: boolean; parts: Part[] }): Promise<PlanFile> {
  const { fonts } = await loadFonts(o.ar);
  const { pages } = layoutPlan(s, fonts, { ...o, date: new Date() });
  return { pages, pictures: new Map(), ar: o.ar };
}

/** Photos arrive after the text, so the pages show at once. A photo that fails leaves a plain square. */
export async function addPictures(plan: PlanFile): Promise<PlanFile> {
  const wanted = new Map(plan.pages.flat().filter((o) => o.kind === 'image').map((o) => [o.key, o]));
  const list = await Promise.all([...wanted].map(async ([key, op]) => [key, await cut(op)] as const));
  return { ...plan, pictures: new Map(list.filter((x): x is [string, HTMLCanvasElement] => x[1] !== null)) };
}

/**
 * Encoded at once with toDataURL. canvas.toBlob waits for the browser to be idle, and with
 * eighty photos in a row Chrome sometimes never answered, so the file was never made.
 */
const jpeg = (c: HTMLCanvasElement) => Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.84).split(',')[1]), (x) => x.charCodeAt(0));
const breathe = () => new Promise<void>((done) => { setTimeout(done); });

export async function toFile(plan: PlanFile): Promise<File> {
  const { files } = await loadFonts(plan.ar);
  const pictures = new Map<string, Uint8Array>();
  for (const [key, canvas] of plan.pictures) {
    pictures.set(key, jpeg(canvas));
    if (pictures.size % 6 === 0) await breathe();
  }
  const data = await writePdf(plan.pages, files, pictures, { title: plan.ar ? 'خطتي من زيتون' : 'My Zaytoun plan', language: plan.ar ? 'ar' : 'en' });
  return new File([data as BlobPart], plan.ar ? 'خطتي-زيتون.pdf' : 'zaytoun-plan.pdf', { type: 'application/pdf' });
}
