import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Router } from 'express';
import { config } from './config.js';
import { Admin } from './models.js';
import { asyncRoute, HttpError } from './http.js';

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD when none exists. */
export async function ensureAdmin() {
  if (await Admin.exists({})) return;
  if (!config.adminPassword) {
    console.warn('No admin account yet — set ADMIN_PASSWORD in backend/.env to create one.');
    return;
  }
  await Admin.create({
    email: config.adminEmail,
    passwordHash: await bcrypt.hash(config.adminPassword, 10),
  });
  console.log(`Admin account created: ${config.adminEmail}`);
}

/** Express middleware: requires "Authorization: Bearer <token>". */
export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next(new HttpError(401, 'Please sign in'));
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return next(new HttpError(401, 'Session expired, please sign in again'));
  }
  // Website customers get tokens from the same secret — they must never reach admin routes.
  if (payload.role !== 'admin') return next(new HttpError(401, 'Please sign in as an admin'));
  req.admin = payload;
  next();
}

export const authRouter = Router();

// Small in-memory brake on password guessing: 10 failed tries per IP per 15 minutes.
const failures = new Map();
const WINDOW_MS = 15 * 60 * 1000;

authRouter.post(
  '/login',
  asyncRoute(async (req, res) => {
    const ip = req.ip;
    const f = failures.get(ip);
    if (f && f.count >= 10 && Date.now() - f.first < WINDOW_MS) {
      throw new HttpError(429, 'Too many attempts. Try again in a few minutes.');
    }
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const admin = email && (await Admin.findOne({ email }));
    const ok = admin && (await bcrypt.compare(password, admin.passwordHash));
    if (!ok) {
      const cur = f && Date.now() - f.first < WINDOW_MS ? f : { count: 0, first: Date.now() };
      failures.set(ip, { ...cur, count: cur.count + 1 });
      throw new HttpError(401, 'Incorrect email or password');
    }
    failures.delete(ip);
    const token = jwt.sign({ sub: admin.id, email: admin.email, role: 'admin' }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });
    res.json({ token, user: admin.toJSON() });
  }),
);

authRouter.get(
  '/me',
  requireAuth,
  asyncRoute(async (req, res) => {
    const admin = await Admin.findById(req.admin.sub);
    if (!admin) throw new HttpError(401, 'Account not found');
    res.json({ user: admin.toJSON() });
  }),
);
