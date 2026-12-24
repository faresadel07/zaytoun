import { useSyncExternalStore } from 'react';

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

// The browser offers installation once, early, so it is caught when this file loads.
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const change = (next: InstallEvent | null) => { offer = next; listeners.forEach((f) => f()); };
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); change(e as InstallEvent); });
  window.addEventListener('appinstalled', () => change(null));
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

/** A function that installs the site as an app, or null where the browser does not offer it. */
export function useInstall(): (() => Promise<void>) | null {
  const event = useSyncExternalStore(subscribe, () => offer, () => null);
  if (!event) return null;
  return async () => { await event.prompt(); await event.userChoice; change(null); };
}
