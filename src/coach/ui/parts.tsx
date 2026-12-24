import type { CSSProperties, ReactNode } from 'react';
import type { Macros } from '../types';
import { useL } from './helpers';

export function Bar({ value, max, color = 'bg-sage-600' }: { value: number; max: number; color?: string }) {
  const pct = Math.min(100, (value / Math.max(1, max)) * 100);
  return (
    <div className="h-1.5 w-full bg-ink-100 dark:bg-ink-700" aria-hidden>
      <div className={`h-full transition-[width] duration-500 ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function MacroBars({ now, target }: { now: Macros; target: Macros }) {
  const { l } = useL();
  const rows = [
    [l('Protein', 'بروتين'), now.protein, target.protein, 'bg-terracotta-500'],
    [l('Carbs', 'كربوهيدرات'), now.carbs, target.carbs, 'bg-gold-500'],
    [l('Fat', 'دهون'), now.fat, target.fat, 'bg-sage-500'],
  ] as const;
  return (
    <div className="grid grid-cols-3 gap-4">
      {rows.map(([name, a, b, color]) => (
        <div key={name}>
          <p className="text-[13px] text-ink-500">{name}</p>
          <p className="mb-2 mt-0.5 text-[15px] font-semibold tabular-nums text-ink-900">
            {Math.round(a)}<span className="font-normal text-ink-500"> / {b} {l('g', 'غ')}</span>
          </p>
          <Bar value={a} max={b} color={color} />
        </div>
      ))}
    </div>
  );
}

export interface Option<T> { value: T; label: string; hint?: string; /** A second line, for the result of choosing this. */ more?: string; /** Shown, but it cannot be chosen. */ off?: boolean }

export function Choice<T extends string | number | boolean>({ label, options, value, onChange, columns = 'grid-cols-2' }: {
  label: string; options: Option<T>[]; value: T; onChange: (v: T) => void; columns?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-[15px] font-semibold text-ink-900">{label}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={`min-h-[52px] border px-3.5 py-2.5 text-start transition-colors ${
              o.value === value ? 'border-sage-600 bg-sage-50 text-ink-900 ring-1 ring-sage-600' : 'border-ink-200 text-ink-700 hover:border-ink-500'
            }`}
          >
            <span className="block text-[15px] font-medium">{o.label}</span>
            {o.hint && <span className="mt-0.5 block text-[13px] leading-snug text-ink-500">{o.hint}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function MultiChoice<T extends string>({ label, options, value, onChange }: {
  label: string; options: Option<T>[]; value: T[]; onChange: (v: T[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-[15px] font-semibold text-ink-900">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])}
              className={`min-h-[44px] border px-4 text-[15px] transition-colors ${on ? 'border-sage-600 bg-sage-50 font-medium text-ink-900 ring-1 ring-sage-600' : 'border-ink-200 text-ink-700 hover:border-ink-500'}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`border border-ink-100 bg-cream-50 p-5 md:p-6 ${className}`}>{children}</section>;
}

export const Heading = ({ children, note }: { children: ReactNode; note?: ReactNode }) => (
  <div className="mb-4">
    <h2 className="text-xl font-semibold text-ink-900">{children}</h2>
    {note && <p className="mt-1 text-[15px] leading-relaxed text-ink-500">{note}</p>}
  </div>
);

/** Two or three views of the same thing. The mark slides to the chosen one. */
export function Segments<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const at = options.findIndex((o) => o.value === value);
  return (
    <div role="radiogroup" aria-label={label} className="segments relative grid bg-ink-100 p-0.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      <span aria-hidden className="segments-mark absolute inset-y-0.5 start-0.5 bg-cream-50 shadow-[0_1px_4px_rgba(0,0,0,0.16)] dark:bg-ink-500" style={{ width: `calc((100% - 4px) / ${options.length})`, '--at': at } as CSSProperties} />
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)} className={`relative h-10 text-[15px] ${o.value === value ? 'font-semibold text-ink-900' : 'font-medium text-ink-600'}`}>{o.label}</button>
      ))}
    </div>
  );
}
