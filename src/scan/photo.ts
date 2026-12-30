/** Sends a photo of a meal to be read. Nothing is kept: not here, and not on the server. */
import { MAX_PHOTO, type Per100, type Plate, type PlateError, type PlateFood } from '../../shared/plate';

const SIDE = 896;
const PATIENCE = 35_000;

async function open(file: Blob): Promise<{ image: CanvasImageSource; width: number; height: number; close: () => void }> {
  try {
    const b = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return { image: b, width: b.width, height: b.height, close: () => b.close() };
  } catch {
    // Some browsers can show a photo they cannot turn into a bitmap.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return { image: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
    } catch (error) { URL.revokeObjectURL(url); throw error; }
  }
}

/** A small copy. Drawing it again also drops the place and the time the camera wrote into the file. */
export async function shrink(file: Blob): Promise<Blob> {
  const photo = await open(file);
  try {
    const k = Math.min(1, SIDE / Math.max(photo.width, photo.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(photo.width * k));
    canvas.height = Math.max(1, Math.round(photo.height * k));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    // A see-through picture would turn black as a JPEG.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(photo.image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.85, 0.6]) {
      const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
      if (small && small.size <= MAX_PHOTO) return small;
    }
    throw new Error('too large');
  } finally { photo.close(); }
}

export type Failure = PlateError | 'offline';
const KNOWN: string[] = ['bad_photo', 'too_many', 'full'] satisfies PlateError[];

export async function readPlate(photo: Blob, signal: AbortSignal): Promise<{ foods: PlateFood[] } | { error: Failure }> {
  try {
    const res = await fetch('/api/plate', { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: photo, signal: AbortSignal.any([signal, AbortSignal.timeout(PATIENCE)]) });
    const body = await res.json() as Plate | { error: string };
    if ('foods' in body && Array.isArray(body.foods)) return { foods: body.foods };
    return { error: 'error' in body && KNOWN.includes(body.error) ? body.error as Failure : 'unavailable' };
  } catch {
    return { error: navigator.onLine ? 'unavailable' : 'offline' };
  }
}

/** Energy, protein, carbohydrate and fat of the plate, or of the part of it that was eaten. */
export const total = (foods: Pick<PlateFood, 'grams' | 'per100'>[], part = 1): Per100 =>
  foods.reduce<Per100>((sum, f) => sum.map((n, i) => n + (f.per100[i] * f.grams * part) / 100) as Per100, [0, 0, 0, 0]);
