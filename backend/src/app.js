import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { connectDb } from './db.js';
import { authRouter, ensureAdmin, requireAuth } from './auth.js';
import { api } from './routes.js';
import { appApi } from './appRoutes.js';
import { publicApi } from './publicRoutes.js';
import { errorHandler } from './http.js';
import { seedIfEmpty } from './seed.js';

/**
 * Database + first admin + demo data, done once per process. Used by the local server
 * (src/server.js) and by the Vercel function (api/index.js), where it runs on the first request.
 */
let readyPromise = null;
export function ready() {
  readyPromise ??= (async () => {
    await connectDb();
    await ensureAdmin();
    await seedIfEmpty();
  })().catch(e => {
    readyPromise = null; // try again on the next request
    throw e;
  });
  return readyPromise;
}

export const app = express();
app.disable('x-powered-by');
// Allowed: CORS_ORIGIN list + this machine / home-network addresses (so a changing Wi-Fi IP
// doesn't break the admin panel or website). Set CORS_ALLOW_LAN=false in production.
const LAN_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/;
const allowLan = process.env.CORS_ALLOW_LAN !== 'false';
app.use(
  cors({
    origin: (origin, cb) =>
      cb(null, !origin || config.corsOrigins.includes(origin) || (allowLan && LAN_ORIGIN.test(origin))),
  }),
);
// Logo uploads (data URLs) need a bigger body; everything else stays small.
const smallJson = express.json({ limit: '200kb' });
const uploadJson = express.json({ limit: '4mb' });
app.use((req, res, next) => (req.path === '/api/settings/branding' ? uploadJson : smallJson)(req, res, next));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
// Opening the API address in a browser shows what it is instead of an error.
const about = (_req, res) =>
  res.json({
    name: 'Caffely API',
    ok: true,
    endpoints: {
      health: '/api/health',
      website: '/api/public/… (menu, reviews, orders, bookings)',
      app: '/api/app/… (mobile app, X-App-Key)',
      admin: '/api/auth/login, then /api/… with a Bearer token',
    },
  });
app.get(['/', '/api', '/api/'], about);
app.use((_req, _res, next) => ready().then(() => next(), next));
app.use('/api/auth', authRouter);
app.use('/api/app', appApi); // Caffely mobile app (X-App-Key)
app.use('/api/public', publicApi); // Caffely website (customers)
app.use('/api', requireAuth, api); // everything else needs a signed-in admin
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found' }));
// Anything outside /api (e.g. a mistyped address) → JSON 404 instead of "Cannot GET …".
app.use((req, res) => res.status(404).json({ message: `Not found: ${req.path}. The API lives under /api` }));
app.use(errorHandler);

// Vercel also picks up src/app.js as an Express entry point, so it needs a default export too.
export default app;
