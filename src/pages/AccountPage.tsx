import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { engine, setAccount, useAccount, type Status } from '../account/state';
import GoogleButton from '../components/GoogleButton';
import { useTranslation } from '../i18n';

type Ask = null | 'out' | 'force' | 'delete';

export default function AccountPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const a = useAccount();
  const [ask, setAsk] = useState<Ask>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  useEffect(() => { document.title = l('My account | Zaytoun', 'حسابي | زيتون'); });

  const run = async (work: () => Promise<boolean>, good: string, bad: string, next: Ask = null) => {
    setBusy(true); setNote('');
    let ok = false;
    try { ok = await work(); } catch { /* the part that talks to the server could not be downloaded */ }
    setBusy(false); setNote(ok ? good : bad); setAsk(ok ? null : next);
  };
  const leave = (anyway: boolean) => run(async () => (await engine()).signOut(anyway),
    l('You are signed out, and nothing of yours is left on this device.', 'خرجت من حسابك، ولم يبق شيء من بياناتك على هذا الجهاز.'),
    anyway ? l('We could not reach the server. Check your connection and try again.', 'تعذر الوصول إلى الخادم. تأكد من اتصالك وحاول مرة أخرى.')
      : l('Some changes are not in your account yet. Signing out now would lose them.', 'بعض التغييرات لم تصل إلى حسابك بعد، والخروج الآن يضيّعها.'), 'force');
  const remove = () => run(async () => (await engine()).deleteAccount(),
    l('Your account and everything in it are deleted.', 'حُذف حسابك وكل ما فيه.'),
    l('We could not delete it. Check your connection and try again.', 'تعذر الحذف. تأكد من اتصالك وحاول مرة أخرى.'), 'delete');

  const confirm = ask && {
    out: { text: l('Your plan and saved recipes are removed from this device and stay in your account. Sign in again and they return.', 'تُزال خطتك ووصفاتك من هذا الجهاز وتبقى في حسابك. ادخل من جديد فتعود كلها.'), yes: l('Sign out', 'سجّل الخروج'), act: () => leave(false) },
    force: { text: a.signed ? l('Sign out and lose the changes that were not saved?', 'هل تخرج وتخسر التغييرات التي لم تُحفظ؟')
      : l('Your sign-in on this device had already ended, and your plan is still here. Erase it from this device?', 'انتهى دخولك على هذا الجهاز من قبل، وما زالت خطتك عليه. هل نمسحها منه؟'),
    yes: a.signed ? l('Sign out anyway', 'اخرج على أي حال') : l('Erase it', 'امسحها'), act: () => leave(true) },
    delete: { text: l('This deletes your account and everything in it for good, on every device you use. What is on this device stays until you erase it.', 'سيُحذف حسابك وكل ما فيه نهائياً. ما على هذا الجهاز يبقى حتى تمسحه أنت.'), yes: l('Yes, delete my account', 'نعم، احذف حسابي'), act: remove },
  }[ask];
  const box = confirm && (
    <div className="mt-6 border border-ink-200 p-5" role="alertdialog" aria-label={confirm.yes}>
      <p className="text-ink-900">{confirm.text}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={busy} aria-busy={busy} onClick={() => void confirm.act()} className={`btn-primary disabled:opacity-60 ${ask === 'out' ? '' : '!bg-terracotta-600 !text-white'}`}>{confirm.yes}</button>
        <button type="button" disabled={busy} onClick={() => { setAsk(null); setNote(''); }} className="btn-outline">{l('Go back', 'تراجع')}</button>
      </div>
    </div>
  );

  if (!a.signed) return (
    <div className="container-narrow pb-20 pt-8 text-[17px] leading-relaxed text-ink-600 md:pt-14">
      {note && <p role="status" className="mb-6 border border-ink-200 p-4 text-ink-900">{note}</p>}
      {ask === 'force' && <div className="mb-10">{box}</div>}
      <h1 className="text-3xl font-semibold leading-tight text-ink-900 md:text-5xl">{l('Your plan on every device', 'خطتك معك على كل جهاز')}</h1>
      <p className="mt-5">{l('Sign in, and your plan, your log and your saved recipes appear on your phone and your laptop. If you change your phone, nothing is lost.', 'ادخل بحسابك فتظهر خطتك وسجلك ووصفاتك المحفوظة على هاتفك وحاسوبك. وإن غيّرت هاتفك فلن يضيع شيء.')}</p>
      <GoogleButton to="/account" className="mt-7 w-full sm:w-auto" />
      <ul className="mt-10">
        {[
          l('An account is a choice. The whole site works without one.', 'الحساب اختياري، والموقع كله يعمل بدونه.'),
          l('From Google we receive your name and email only. We never see your password.', 'نأخذ من Google اسمك وبريدك فقط، ولا نرى كلمة مرورك أبداً.'),
          l('Signing in sets only the cookies needed to keep you signed in. None of them track you.', 'تسجيل الدخول يضع فقط ملفات الكوكيز اللازمة لتبقى داخل حسابك، ولا شيء منها يتتبعك.'),
          l('You can delete the account and everything in it at any time.', 'يمكنك حذف الحساب وكل ما فيه في أي وقت.'),
        ].map((x) => <li key={x} className="border-t border-ink-100 py-3">{x}</li>)}
      </ul>
      <Link to="/privacy" className="mt-4 inline-flex min-h-11 items-center font-medium text-ink-900 underline underline-offset-4">{l('What we keep and why', 'ماذا نحفظ ولماذا')}</Link>
    </div>
  );

  const at = new Date(a.savedAt);
  const time = `${at.getHours()}:${String(at.getMinutes()).padStart(2, '0')}`;
  const words: Record<Status, string> = {
    loading: l('Getting your things from your account', 'نحضر بياناتك من حسابك'),
    saving: l('Saving', 'نحفظ التغييرات'),
    saved: l(`Everything is saved. Last checked at ${time}.`, `كل شيء محفوظ. آخر تأكد الساعة ${time}.`),
    waiting: l('We could not reach your account. What you do stays on this device and is sent as soon as we can.', 'لم نصل إلى حسابك الآن. ما تفعله يبقى على هذا الجهاز ويُرسل حالما نستطيع.'),
    choose: l('Your account and this device have two different plans. Nothing is saved until you choose one.', 'في حسابك خطة وعلى هذا الجهاز خطة مختلفة. لن نحفظ شيئاً قبل أن تختار واحدة.'),
    old: l('Reload the page to get the newest version of Zaytoun.', 'أعد تحميل الصفحة لتحصل على أحدث نسخة من زيتون.'),
    full: l('Your account is full. Remove some saved recipes to continue.', 'امتلأ حسابك. احذف بعض الوصفات المحفوظة لنكمل الحفظ.'),
    blocked: l('This browser does not let the site keep anything, so your plan cannot be shown here. Leave private browsing or free some space.', 'هذا المتصفح يمنع الموقع من حفظ أي شيء، فلا يمكن عرض خطتك هنا. اخرج من التصفح الخاص أو وفّر مساحة.'),
  };

  return (
    <div className="container-narrow pb-20 pt-8 text-[17px] leading-relaxed text-ink-600 md:pt-14">
      <h1 className="text-3xl font-semibold leading-tight text-ink-900 md:text-5xl"><bdi>{a.name || l('My account', 'حسابي')}</bdi></h1>
      {a.email && <p className="mt-2 break-all"><bdi>{a.email}</bdi></p>}
      <div className="mt-6 border border-ink-100 p-5">
        <p role="status" className="text-ink-900">{words[a.status]}</p>
        {a.status === 'choose' && a.later && <button type="button" onClick={() => setAccount({ later: false })} className="btn-primary mt-4">{l('Choose a plan', 'اختر الخطة')}</button>}
      </div>

      <h2 className="mt-10 text-xl font-semibold text-ink-900">{l('In your account', 'في حسابك')}</h2>
      <ul className="mt-3">
        <li className="border-t border-ink-100"><Link to="/plan" className="flex min-h-14 items-center text-ink-900">{l('Your plan: meals, training and shopping', 'خطتك: الوجبات والتمارين والتسوق')}</Link></li>
        <li className="border-t border-ink-100"><Link to="/plan?tab=progress" className="flex min-h-14 items-center text-ink-900">{l('Your log: weights, meals, water and workouts', 'سجلك: الأوزان والوجبات والماء والتمارين')}</Link></li>
        <li className="border-y border-ink-100"><Link to="/favorites" className="flex min-h-14 items-center text-ink-900">{l('Your saved recipes and short videos', 'وصفاتك والفيديوهات القصيرة المحفوظة')}</Link></li>
      </ul>

      {note && <p role="alert" className="mt-8 text-terracotta-600">{note}</p>}
      {box ?? (
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={() => { setNote(''); setAsk('out'); }} className="btn-outline">{l('Sign out', 'تسجيل الخروج')}</button>
          <button type="button" onClick={() => { setNote(''); setAsk('delete'); }} className="min-h-11 text-[16px] font-medium text-terracotta-600 underline underline-offset-4">{l('Delete my account', 'احذف حسابي')}</button>
        </div>
      )}
    </div>
  );
}
