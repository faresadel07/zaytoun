/**
 * Learns real expenditure from weigh-ins. The slope of a least squares line
 * through the weights removes daily water noise; energy stored or lost is then
 * added back to what was eaten.
 */
import { KCAL_PER_KG } from './targets';

export interface WeighIn { date: string; kg: number }
export interface Learned { tdee: number; perWeekKg: number; days: number; confident: boolean }

const dayNo = (date: string) => Math.round(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function slopePerDay(w: WeighIn[]): number {
  const xs = w.map((p) => dayNo(p.date)); const n = w.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n; const my = w.reduce((a, p) => a + p.kg, 0) / n;
  const den = xs.reduce((a, v) => a + (v - mx) ** 2, 0);
  return den ? w.reduce((a, p, i) => a + (xs[i] - mx) * (p.kg - my), 0) / den : 0;
}

/** Needs 10 days and 5 weigh-ins. `eaten` is average daily energy. */
export function learn(all: WeighIn[], eaten: number, formula: number): Learned | null {
  if (!all.length) return null;
  const sorted = [...all].sort((a, b) => a.date.localeCompare(b.date));
  const end = dayNo(sorted[sorted.length - 1].date);
  const w = sorted.filter((p) => end - dayNo(p.date) <= 28);
  const days = end - dayNo(w[0].date);
  if (w.length < 5 || days < 10) return null;
  const slope = slopePerDay(w);
  const raw = eaten - slope * KCAL_PER_KG;
  // Trust the data more as it grows, and never move past 25% of the formula.
  const trust = Math.min(1, days / 21) * Math.min(1, w.length / 10);
  const blended = formula + (raw - formula) * trust;
  return {
    tdee: Math.round(Math.min(formula * 1.25, Math.max(formula * 0.75, blended))),
    perWeekKg: Math.round(slope * 7 * 100) / 100, days, confident: trust > 0.7,
  };
}

/** Exponentially smoothed weight for the chart. */
export function trend(w: WeighIn[]): number[] {
  let t = w[0]?.kg ?? 0;
  return w.map((p) => (t += (p.kg - t) * 0.25));
}
