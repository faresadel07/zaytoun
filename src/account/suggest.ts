/**
 * Google's own suggestion: a small box with the person's email, so that signing
 * in is one press. The box belongs to Google and the site cannot read what is in
 * it. We only receive an answer once they press it.
 */
/** Public by design: it is in the address of every sign-in page. */
const CLIENT_ID = '884359021090-k4mbn29avo8pa8a95g66rrkkf10udc67.apps.googleusercontent.com';
const SCRIPT = 'https://accounts.google.com/gsi/client';

interface Id {
  initialize(o: Record<string, unknown> & { callback: (r: { credential?: string }) => void }): void;
  prompt(): void;
  cancel(): void;
}
const google = () => (window as { google?: { accounts?: { id?: Id } } }).google?.accounts?.id;

let loading: Promise<void> | undefined;
const load = () => (loading ??= new Promise<void>((resolve, reject) => {
  const s = document.createElement('script');
  s.src = SCRIPT;
  s.async = true;
  s.onload = () => resolve();
  s.onerror = () => { loading = undefined; s.remove(); reject(new Error('blocked')); };
  document.head.append(s);
}));

/** A site saved to an iPhone's home screen cannot open Google's window and come back. */
const homeScreen = () => (navigator as { standalone?: boolean }).standalone === true;

let ready = false;
let answer: (ok: boolean) => void = () => {};

async function pressed(credential?: string) {
  try {
    const res = await fetch('/api/auth/tap', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential }), signal: AbortSignal.timeout(20_000) });
    answer(res.ok);
  } catch {
    answer(false);
  }
}

/** Offers it once the page has settled. Returns how to take it back. */
export function suggest(done: (ok: boolean) => void): () => void {
  if (homeScreen()) return () => {};
  answer = done;
  let off = false;
  const timer = window.setTimeout(() => {
    load().then(() => {
      const id = google();
      if (off || !id) return;
      if (!ready) {
        id.initialize({ client_id: CLIENT_ID, callback: (r) => void pressed(r.credential), context: 'signin', auto_select: false, cancel_on_tap_outside: false, itp_support: true, use_fedcm_for_prompt: true });
        ready = true;
      }
      id.prompt();
    }).catch(() => { /* Blocked or offline. The button on the page still works. */ });
  }, 1500);
  return () => { off = true; window.clearTimeout(timer); google()?.cancel(); };
}
