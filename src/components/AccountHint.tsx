import { useAccount } from '../account/state';
import { useTranslation } from '../i18n';
import GoogleButton from './GoogleButton';

/** A quiet offer to people without an account, where they have something worth keeping. */
export default function AccountHint({ to, title, text, className = '' }: { to: '/plan' | '/favorites'; title: [en: string, ar: string]; text: [en: string, ar: string]; className?: string }) {
  const { language } = useTranslation();
  const { signed } = useAccount();
  const k = language === 'ar' ? 1 : 0;
  if (signed) return null;
  return (
    <aside className={`flex flex-col gap-4 border border-ink-100 p-5 md:flex-row md:items-center md:justify-between md:gap-8 ${className}`}>
      <div>
        <p className="text-[17px] font-semibold text-ink-900">{title[k]}</p>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-600">{text[k]}</p>
      </div>
      <GoogleButton to={to} className="flex-none" />
    </aside>
  );
}
