import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import AccountGate from './AccountGate';
import OfflineNotice from './OfflineNotice';
import { warmPages } from '../lib/warm';

/** Where each visited page was scrolled to, so Back returns to the same spot. */
const positions = new Map<string, number>();

function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const back = useNavigationType() === 'POP';
  const lastPath = useRef('');

  useEffect(() => { window.history.scrollRestoration = 'manual'; }, []);

  useEffect(() => {
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    const save = () => positions.set(key, window.scrollY);
    const target = back ? positions.get(key) : undefined;
    let timer = 0;
    // The page may still be loading: try again until it is tall enough.
    const retry = (ready: () => boolean) => {
      let left = 25;
      timer = window.setInterval(() => { if (ready() || --left <= 0) window.clearInterval(timer); }, 80);
    };
    const stop = () => window.clearInterval(timer);
    if (target !== undefined) {
      const restore = () => { window.scrollTo({ top: target, behavior: 'instant' }); return Math.abs(window.scrollY - target) < 2; };
      if (!restore()) retry(restore);
    } else if (hash) {
      if (samePage) save(); else window.scrollTo({ top: 0, behavior: 'instant' });
      retry(() => { const el = document.getElementById(hash.slice(1)); el?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return Boolean(el); });
    } else if (!samePage) window.scrollTo({ top: 0, behavior: 'instant' });
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    return () => { stop(); window.removeEventListener('scroll', save); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); };
  }, [pathname, hash, key, back]);
  return null;
}

export default function Layout() {
  const { pathname } = useLocation();
  const inPlan = pathname === '/plan';
  useEffect(() => { const id = window.setTimeout(warmPages, 2500); return () => window.clearTimeout(id); }, []);
  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream-50">
      <ScrollManager />
      <Header />
      <AccountGate />
      <OfflineNotice />
      <main className="flex-1 overflow-x-clip">
        <Suspense fallback={<div className="min-h-[80dvh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      {!inPlan && <Footer />}
    </div>
  );
}
