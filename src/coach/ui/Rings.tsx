export interface Ring { name: string; value: number; max: number; color: string }

const SIZE = 132; const THICK = 13; const GAP = 3;

/** The day at a glance: one ring for each thing to finish. */
export default function Rings({ rings }: { rings: Ring[] }) {
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-[132px] w-[132px] flex-none -rotate-90 rtl:-scale-y-100" role="img" aria-label={rings.map((r) => `${r.name} ${Math.round((r.value / Math.max(1, r.max)) * 100)}%`).join(', ')}>
      {rings.map((r, i) => {
        const radius = SIZE / 2 - THICK / 2 - i * (THICK + GAP);
        const share = Math.min(1, r.value / Math.max(1, r.max));
        return (
          <g key={r.name} fill="none" strokeWidth={THICK} className={r.color}>
            <circle cx={SIZE / 2} cy={SIZE / 2} r={radius} stroke="currentColor" opacity={0.18} />
            {share > 0 && <circle cx={SIZE / 2} cy={SIZE / 2} r={radius} pathLength={100} stroke="currentColor" strokeLinecap={share > 0.99 ? 'butt' : 'round'} strokeDasharray={`${share * 100} 100`} className="ring-arc" />}
          </g>
        );
      })}
    </svg>
  );
}
