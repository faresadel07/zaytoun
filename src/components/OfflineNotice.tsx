import { useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';
import { useTranslation } from '../i18n';

const subscribe = (f: () => void) => {
  window.addEventListener('online', f); window.addEventListener('offline', f);
  return () => { window.removeEventListener('online', f); window.removeEventListener('offline', f); };
};

/** One line under the header while there is no connection. */
export default function OfflineNotice() {
  const { language } = useTranslation();
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <p role="status" className="flex min-h-11 items-center justify-center gap-2 bg-ink-900 px-4 text-[14px] text-cream-50">
      <WifiOff className="h-4 w-4 flex-none" />
      {language === 'ar' ? 'لا يوجد اتصال. خطتك وما فتحته من قبل يعملان.' : 'No connection. Your plan and the pages you opened before still work.'}
    </p>
  );
}
