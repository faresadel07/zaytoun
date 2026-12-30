import type { IncomingMessage, ServerResponse } from 'node:http';
import { Firestore } from 'firebase-admin/firestore';
import { OAuth2Client } from 'google-auth-library';
import { loadEnv, type Plugin } from 'vite';
import type { Google } from './google.js';
import { handle } from './handler.js';
import { isPlate, plate } from './plate.js';

/** The emulator, reached by the same kind of requests as the real database, and as its owner. */
export function localFirestore(): Firestore {
  const auth = new OAuth2Client();
  auth.setCredentials({ access_token: 'owner', expiry_date: Date.now() + 1e12 });
  return new Firestore({ projectId: 'demo-zaytoun', preferRest: true, auth });
}

/** Stands in for Google on this computer. The code is the account, and whoever `person` names is signed in. */
export const pretend = (person: () => string): Google => ({
  page: ({ state, back }) => `${back}?${new URLSearchParams({ state, code: person() })}`,
  person: (code) => Promise.resolve({ id: `dev${Buffer.from(code).toString('hex')}`, name: code, email: 'someone@example.com' }),
  vouched: (token) => (token.startsWith('ok.') ? pretend(person).person(token.slice(3).split('#')[0], '', '').then((p) => ({ ...p, once: Buffer.from(token).toString('hex') })) : Promise.reject(new Error('forged'))),
  forget: () => Promise.resolve(),
});

const read = (req: IncomingMessage) => new Promise<Buffer>((resolve, reject) => {
  const parts: Buffer[] = [];
  req.on('data', (c: Buffer) => parts.push(c));
  req.on('end', () => resolve(Buffer.concat(parts)));
  req.on('error', reject);
});

/** Runs the same API inside `npm run dev` and `npm run preview`, on the Firestore emulator. */
export function localApi(): Plugin {
  let db: Firestore | undefined;
  type Use = { use(path: string, fn: (req: IncomingMessage, res: ServerResponse) => void): unknown };
  const mount = (app: Use) => app.use('/api', (req, res) => {
    void (async () => {
      if (isPlate(new Request(`http://localhost/api${req.url ?? ''}`))) {
        const env = loadEnv('development', process.cwd(), 'CLOUDFLARE_');
        const photo = await read(req);
        const answer = await plate(
          new Request('http://localhost/api/plate', { method: req.method, headers: { 'content-type': req.headers['content-type'] ?? '', 'x-forwarded-for': 'local', 'x-note': String(req.headers['x-note'] ?? ''), origin: req.headers.origin ?? '' }, body: photo.length ? new Uint8Array(photo) : undefined }),
          { account: env.CLOUDFLARE_ACCOUNT_ID, token: env.CLOUDFLARE_AI_TOKEN, origins: [`http://${req.headers.host}`] },
        );
        res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
        return;
      }
      if (!process.env.FIRESTORE_EMULATOR_HOST) {
        res.writeHead(503, { 'content-type': 'application/json' }).end('{"error":"unavailable"}');
        return;
      }
      db ??= localFirestore();
      const body = req.method === 'GET' ? undefined : await read(req);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
      headers.set('x-forwarded-for', req.socket.remoteAddress ?? 'local');
      // A test picks who signs in with the cookie `as`.
      const as = /(?:^|; )as=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
      const reply = await handle(
        new Request(`http://localhost/api${req.url ?? ''}`, { method: req.method, headers, body: body?.length ? new Uint8Array(body) : undefined }),
        { db, secret: 'local', origin: `http://${req.headers.host}`, google: pretend(() => decodeURIComponent(as ?? 'Faris')) },
      );
      const out: Record<string, string | string[]> = Object.fromEntries(reply.headers);
      if (reply.headers.getSetCookie().length) out['set-cookie'] = reply.headers.getSetCookie();
      res.writeHead(reply.status, out);
      res.end(await reply.text());
    })().catch((error: unknown) => {
      console.error(error);
      res.writeHead(500).end();
    });
  });
  return { name: 'zaytoun-local-api', configureServer: (s) => void mount(s.middlewares), configurePreviewServer: (s) => void mount(s.middlewares) };
}
