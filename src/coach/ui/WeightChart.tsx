import { useState } from 'react';
import { trend, type WeighIn } from '../progress';
import { useL } from './helpers';

// Drawn close to its real size, so labels stay readable on a phone.
const W = typeof window !== 'undefined' && window.innerWidth < 700 ? 340 : 640; const H = 220; const PAD = { l: 44, r: 16, t: 16, b: 28 };
const shortDate = (d: string) => { const [, m, day] = d.split('-'); return `${Number(day)}/${Number(m)}`; };

export default function WeightChart({ weights }: { weights: WeighIn[] }) {
  const { l } = useL();
  const [at, setAt] = useState<number | null>(null);
  const line = trend(weights);
  const days = weights.map((w) => Date.parse(w.date) / 86_400_000);
  const span = Math.max(1, days[days.length - 1] - days[0]);
  const all = [...weights.map((w) => w.kg), ...line];
  const lo = Math.floor(Math.min(...all) - 0.5); const hi = Math.ceil(Math.max(...all) + 0.5);
  const x = (i: number) => PAD.l + ((days[i] - days[0]) / span) * (W - PAD.l - PAD.r);
  const y = (kg: number) => PAD.t + ((hi - kg) / (hi - lo)) * (H - PAD.t - PAD.b);
  const ticks = [lo, (lo + hi) / 2, hi];
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setAt(weights.reduce((b, _, i) => (Math.abs(x(i) - px) < Math.abs(x(b) - px) ? i : b), 0));
  };
  return (
    <figure dir="ltr" className="relative">
      <div className="mb-2 flex justify-end gap-5 text-[13px] text-ink-600" dir="auto">
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-sage-600" />{l('Trend', 'الاتجاه')}</span>
        <span className="flex items-center gap-2"><span className="h-2 w-2 bg-ink-300" />{l('Weigh-in', 'قراءة الميزان')}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img" aria-label={l('Weight over time', 'الوزن مع الوقت')} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setAt(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="stroke-ink-100 dark:stroke-ink-700" />
            <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-ink-500 text-[13px]">{t}</text>
          </g>
        ))}
        {weights.map((w, i) => <rect key={w.date} x={x(i) - 4} y={y(w.kg) - 4} width={8} height={8} className="fill-ink-300" />)}
        <polyline points={line.map((k, i) => `${x(i)},${y(k)}`).join(' ')} fill="none" strokeWidth={2.5} className="stroke-sage-600" />
        {at !== null && <line x1={x(at)} x2={x(at)} y1={PAD.t} y2={H - PAD.b} className="stroke-ink-400" />}
        <text x={PAD.l} y={H - 6} className="fill-ink-500 text-[13px]">{shortDate(weights[0].date)}</text>
        <text x={W - PAD.r} y={H - 6} textAnchor="end" className="fill-ink-500 text-[13px]">{shortDate(weights[weights.length - 1].date)}</text>
      </svg>
      {at !== null && (
        <div dir="auto" className="pointer-events-none absolute top-8 border border-ink-200 bg-cream-50 px-3 py-2 text-[13px] tabular-nums text-ink-700" style={x(at) > W / 2 ? { right: `${100 - (x(at) / W) * 100 + 2}%` } : { left: `${(x(at) / W) * 100 + 2}%` }}>
          <strong className="text-ink-900">{weights[at].kg} {l('kg', 'كغ')}</strong><br />{l('Trend', 'الاتجاه')} {line[at].toFixed(1)}<br />{shortDate(weights[at].date)}
        </div>
      )}
    </figure>
  );
}
