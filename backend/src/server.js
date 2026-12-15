import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { connectDb, disconnectDb } from './db.js';
import { authRouter, ensureAdmin, requireAuth } from './auth.js';
import { api } from './routes.js';
import { appApi } from './appRoutes.js';
import { publicApi } from './publicRoutes.js';
import { errorHandler } from './http.js';
import { seedIfEmpty } from './seed.js';

const app = express();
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
app.use(express.json({ limit: '200kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/app', appApi); // Caffely mobile app (X-App-Key)
app.use('/api/public', publicApi); // Caffely website (customers)
app.use('/api', requireAuth, api); // everything else needs a signed-in admin
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

await connectDb();
await ensureAdmin();
await seedIfEmpty();

const server = app.listen(config.port, () => {
  console.log(`Caffely API ready on http://localhost:${config.port}/api`);
});

const shutdown = async () => {
  server.close();
  await disconnectDb();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
