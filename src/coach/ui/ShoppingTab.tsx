import { useMemo, useState } from 'react';
import { Check, Minus, Plus, Share2 } from 'lucide-react';
import { AISLES, amount, countAr, listAsText, shoppingList } from '../shopping';
import { update, type CoachState } from '../store';
import { useL } from './helpers';
import Cost from './Cost';

export default function ShoppingTab({ s }: { s: CoachState }) {
  const { ar, l } = useL();
  const [copied, setCopied] = useState(false);
  const list = useMemo(() => shoppingList(s.week, s.people), [s.week, s.people]);
  const bought = new Set(s.bought);
  const all = list.aisles.reduce((n, g) => n + g.lines.length, 0);
  const done = list.aisles.reduce((n, g) => n + g.lines.filter((x) => bought.has(x.item.id)).length, 0);
  const people = (d: number) => update((o) => ({ people: Math.min(8, Math.max(1, o.people + d)) }));
  const toggle = (id: string) => update((o) => ({ bought: o.bought.includes(id) ? o.bought.filter((x) => x !== id) : [...o.bought, id] }));

  async function share() {
    const text = listAsText(list, ar);
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      setCopied(true); window.setTimeout(() => setCopied(false), 2000);
    } catch { /* the user closed the share menu */ }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-ink-600">{l(`${done} of ${all} in the basket`, `${done} من ${all} في السلة`)}</p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-ink-200">
            <button type="button" onClick={() => people(-1)} disabled={s.people <= 1} aria-label={l('Fewer people', 'أنقص شخصًا')} className="grid h-11 w-11 place-items-center disabled:opacity-40"><Minus className="h-4 w-4" /></button>
            <span className="min-w-[88px] text-center text-[15px]" aria-live="polite">{ar ? countAr(s.people, 'شخص واحد', 'شخصان', 'أشخاص') : `${s.people} ${s.people === 1 ? 'person' : 'people'}`}</span>
            <button type="button" onClick={() => people(1)} disabled={s.people >= 8} aria-label={l('More people', 'أضف شخصًا')} className="grid h-11 w-11 place-items-center disabled:opacity-40"><Plus className="h-4 w-4" /></button>
          </div>
          <button type="button" onClick={share} className="inline-flex h-11 items-center gap-2 border border-ink-200 px-4 text-[15px] font-medium hover:border-ink-900"><Share2 className="h-4 w-4" />{copied ? l('Copied', 'تم النسخ') : l('Send the list', 'أرسل القائمة')}</button>
        </div>
      </div>
      <Cost s={s} people={s.people} className="mb-8" />
      <div className="columns-1 gap-10 md:columns-2 xl:columns-3">
        {list.aisles.map((g) => (
          <section key={g.aisle} className="mb-8 break-inside-avoid">
            <h2 className="mb-1 text-lg font-semibold">{AISLES[g.aisle][ar ? 1 : 0]}</h2>
            <ul>
              {g.lines.map((x) => {
                const on = bought.has(x.item.id);
                return (
                  <li key={x.item.id} className="border-b border-ink-100">
                    <button type="button" aria-pressed={on} onClick={() => toggle(x.item.id)} className="flex min-h-[48px] w-full items-center gap-3 text-start">
                      <span className={`grid h-5 w-5 flex-none place-items-center border ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-300'}`}>{on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}</span>
                      <span className={`flex-1 text-[16px] ${on ? 'text-ink-400 line-through' : 'text-ink-900'}`}>{ar ? x.item.ar : x.item.en}</span>
                      <span className="text-[14px] tabular-nums text-ink-500">{amount(x, ar)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {list.staples.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="mb-2 text-lg font-semibold">{l('Check you have these', 'تأكد أنها عندك')}</h2>
            <p className="text-[15px] leading-loose text-ink-600">{list.staples.map((i) => (ar ? i.ar : i.en)).join(ar ? '، ' : ', ')}</p>
          </section>
        )}
      </div>
    </div>
  );
}
