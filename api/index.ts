import { cert, getApps, initializeApp, type App, type ServiceAccount } from 'firebase-admin/app';
import { initializeFirestore } from 'firebase-admin/firestore';
import { createHash } from 'node:crypto';
import { createGoogle } from '../server/google.js';
import { handle, type Env } from '../server/handler.js';
import { isPlate, plate } from '../server/plate.js';

const ORIGIN = 'https://www.zaytoun.online';

let ready: Env | undefined;

function start(): Env {
  const { FIREBASE_SERVICE_ACCOUNT, FIREBASE_API_KEY, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!FIREBASE_SERVICE_ACCOUNT || !FIREBASE_API_KEY || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) throw new Error('The Firebase settings are missing');
  const key = JSON.parse(FIREBASE_SERVICE_ACCOUNT) as ServiceAccount & { private_key: string };
  const app: App = getApps()[0] ?? initializeApp({ credential: cert(key) });
  return {
    // Plain requests instead of a long-lived channel: quicker to start in a function.
    db: initializeFirestore(app, { preferRest: true }),
    google: createGoogle({ clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET, apiKey: FIREBASE_API_KEY }, async () => (await import('firebase-admin/auth')).getAuth(app)),
    origin: ORIGIN,
    // Signs the cookies. A new service account key therefore signs everyone out.
    secret: createHash('sha256').update(`zaytoun sessions ${key.private_key}`).digest('hex'),
  };
}

/** Out of its daily allowance the database asks to be tried again a minute later. The page gives up at 20 seconds. */
const PATIENCE = 15_000;

async function run(req: Request): Promise<Response> {
  // Reading a photo needs no account and no database.
  if (isPlate(req)) return plate(req, { account: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_AI_TOKEN, origins: [ORIGIN, ORIGIN.replace('www.', '')] });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    ready ??= start();
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('the database did not answer in time')), PATIENCE);
    });
    return await Promise.race([handle(req, ready), late]);
  } catch (error) {
    // Only the reason: a parse error could quote part of the key.
    console.error('unavailable:', error instanceof SyntaxError ? 'FIREBASE_SERVICE_ACCOUNT is not JSON' : (error as Error).message);
    if (/[/=]auth[/%]/.test(req.url) && req.method === 'GET') return new Response(null, { status: 302, headers: { location: '/account?signin=failed', 'cache-control': 'no-store' } });
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  } finally {
    clearTimeout(timer);
  }
}

export { run as DELETE, run as GET, run as POST };
