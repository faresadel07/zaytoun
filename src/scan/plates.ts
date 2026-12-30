/** The last plates read on this device, to use again with one tap. Foods and amounts only, never the photo. */
import type { PlateFood } from '../../shared/plate';

export const PLATES_KEY = 'zaytoun:plates:v1';
const MOST = 12;
export interface SavedPlate { id: number; foods: PlateFood[] }

const isFood = (v: unknown): v is PlateFood => {
  const f = v as PlateFood | null;
  return typeof f === 'object' && f !== null && typeof f.en === 'string' && typeof f.ar === 'string' && Number.isFinite(f.grams) && Array.isArray(f.per100) && f.per100.length === 4 && f.per100.every((n) => Number.isFinite(n));
};

export function readPlates(): SavedPlate[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(PLATES_KEY) ?? '[]');
    return Array.isArray(list) ? (list as SavedPlate[]).filter((p) => p && Number.isFinite(p.id) && Array.isArray(p.foods) && p.foods.length > 0 && p.foods.every(isFood)).slice(0, MOST) : [];
  } catch { return []; }
}

function write(list: SavedPlate[]) {
  try { localStorage.setItem(PLATES_KEY, JSON.stringify(list.slice(0, MOST))); } catch { /* a full or blocked store only means it is not remembered */ }
}
const names = (p: Pick<SavedPlate, 'foods'>) => p.foods.map((f) => f.en.toLowerCase()).sort().join('|');

/** Newest first. The same foods again take the place of the older plate. */
export function keepPlate(plate: SavedPlate) {
  write([plate, ...readPlates().filter((p) => p.id !== plate.id && names(p) !== names(plate))]);
}
export function dropPlate(id: number): SavedPlate[] {
  write(readPlates().filter((p) => p.id !== id));
  return readPlates();
}
