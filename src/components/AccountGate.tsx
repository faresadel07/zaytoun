import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { engine, setAccount, useAccount, type PlanGlance } from '../account/state';
import type { Side } from '../account/records';
import { suggest } from '../account/suggest';
import { goalName, useL } from '../coach/ui/names';
import { Sheet } from './Sheet';

function Plans({ plans, onClose }: { plans: Record<Side, PlanGlance>; onClose: () => void }) {
  const { ar, l } = useL();
  const [busy, setBusy] = useState(false);
  const pick = (side: Side) => { setBusy(true); void engine().then((e) => e.choose(side)); };
  const when = (at: number) => { const d = new Date(at); return at > 1e12 ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : ''; };
  return (
    <Sheet title={l('Which plan do you want?', 'أي خطة تريد؟')} onClose={onClose}>
      <p className="text-[16px] leading-relaxed text-ink-600">{l('Your account has a plan, and this device has a different one. Choose the one to keep on all your devices. Your weights, meals and workouts from both are kept.', 'في حسابك خطة، وعلى هذا الجهاز خطة مختلفة. اختر التي تبقى على كل أجهزتك. أما أوزانك ووجباتك وتمارينك فتبقى من الاثنتين.')}</p>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {(['theirs', 'mine'] as const).map((side) => {
          const p = plans[side];
          return (
            <button key={side} type="button" disabled={busy} onClick={() => pick(side)} className="border border-ink-200 p-5 text-start transition-colors hover:border-ink-900 disabled:opacity-60">
              <span className="block text-[15px] text-ink-500">{side === 'mine' ? l('On this device', 'على هذا الجهاز') : l('In your account', 'في حسابك')}</span>
              <span className="mt-1 block text-lg font-semibold text-ink-900">{goalName(p as Parameters<typeof goalName>[0])[ar ? 1 : 0]}</span>
              <span className="mt-1 block text-[15px] text-ink-600">{l(`${p.weightKg} kg, training ${p.trainDays} days a week`, `${p.weightKg} كغ، وأيام التمرين في الأسبوع: ${p.trainDays}`)}</span>
              {when(p.edited) && <span className="mt-1 block text-[15px] text-ink-500">{l('Changed ', 'آخر تعديل ')}<bdi>{when(p.edited)}</bdi></span>}
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

/** Starts the sync for people with an account, and asks or tells them the few things that need it. */
export default function AccountGate() {
  const { l } = useL();
  const { signed, status, plans, later } = useAccount();
  const [params, setParams] = useSearchParams();
  const came = params.get('signin');
  const [news, setNews] = useState<string | null>(null);
  /** Someone who just signed out is not asked to come straight back. */
  const [stranger] = useState(!signed);

  useEffect(() => { if (signed) void engine().then((e) => e.start()).catch(() => setAccount({ status: 'waiting' })); }, [signed]);
  useEffect(() => {
    if (signed || !stranger) return;
    return suggest((ok) => {
      if (ok) setAccount({ signed: true, status: 'loading' });
      setNews(ok ? 'in' : 'refused');
    });
  }, [signed, stranger]);
  useEffect(() => {
    if (news !== 'in') return;
    const t = window.setTimeout(() => setNews(null), 6000);
    return () => window.clearTimeout(t);
  }, [news]);
  if (came && came !== news) setNews(came);
  useEffect(() => {
    if (came) setParams((p) => { p.delete('signin'); return p; }, { replace: true });
  }, [came, setParams]);

  // They pressed Google's box from anywhere on the page, so the answer must be seen from there.
  const here = news === 'in' || news === 'refused';
  const line = news === 'failed' || news === 'refused' ? l('Signing in did not work. Please try again.', 'لم يكتمل الدخول. حاول مرة أخرى.')
    : news === 'in' ? l('You are signed in. Your plan and saved recipes are kept in your account.', 'دخلت إلى حسابك. خطتك ووصفاتك المحفوظة تُحفظ فيه.')
      : news === 'cancelled' ? l('You left before signing in. Nothing changed.', 'خرجت قبل إكمال الدخول. لم يتغير شيء.')
        : status === 'old' ? l('Zaytoun was updated on another device of yours.', 'تحدّث زيتون على جهازك الآخر.') : '';

  return (
    <>
      {line && (
        <p role="status" className={`flex min-h-11 items-center justify-center gap-2 bg-ink-900 px-4 text-[15px] text-cream-50 ${here ? 'fixed inset-x-0 top-0 z-[60] pt-[env(safe-area-inset-top)]' : ''}`}>
          {line}
          {status === 'old' && !news ? <button type="button" onClick={() => window.location.reload()} className="h-11 px-2 font-medium underline underline-offset-4">{l('Reload', 'أعد التحميل')}</button>
            : <button type="button" onClick={() => setNews(null)} aria-label={l('Close', 'إغلاق')} className="grid h-11 w-11 place-items-center"><X className="h-4 w-4" /></button>}
        </p>
      )}
      {status === 'choose' && plans && !later && <Plans plans={plans} onClose={() => setAccount({ later: true })} />}
    </>
  );
}
