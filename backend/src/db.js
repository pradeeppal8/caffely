import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { config } from './config.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const LOCAL_PORT = 27018;
const DB_PATH = path.join(here, '..', '.mongo-data');

/** True when something is listening on 127.0.0.1:<port>. */
const portOpen = port =>
  new Promise(resolve => {
    const s = net.connect({ host: '127.0.0.1', port }, () => {
      s.destroy();
      resolve(true);
    });
    s.on('error', () => resolve(false));
    s.setTimeout(800, () => {
      s.destroy();
      resolve(false);
    });
  });

/**
 * When MONGODB_URI is empty: make sure a local MongoDB is running on 127.0.0.1:27018 with its
 * data in backend/.mongo-data. It's started as its own background process (like a MongoDB
 * service), so API restarts don't stop it. Stop it with `npm run db:stop`.
 */
async function ensureLocalMongo() {
  if (await portOpen(LOCAL_PORT)) return;
  const { MongoBinary } = await import('mongodb-memory-server');
  console.log('Starting local MongoDB (first run downloads it, please wait)…');
  const bin = await MongoBinary.getPath();
  fs.mkdirSync(DB_PATH, { recursive: true });
  const child = spawn(bin, ['--dbpath', DB_PATH, '--port', String(LOCAL_PORT), '--bind_ip', '127.0.0.1'], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  for (let i = 0; i < 60; i++) {
    if (await portOpen(LOCAL_PORT)) return;
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error(`Local MongoDB did not start on port ${LOCAL_PORT}`);
}

export async function connectDb() {
  let uri = config.mongoUri;
  if (!uri) {
    await ensureLocalMongo();
    uri = `mongodb://127.0.0.1:${LOCAL_PORT}/caffely`;
  }
  // j: true → a write is in the journal before it's acknowledged (nothing lost on a hard stop).
  await mongoose.connect(uri, { writeConcern: { w: 1, j: true } });
  console.log(`MongoDB connected (${config.mongoUri ? 'MONGODB_URI' : `local 127.0.0.1:${LOCAL_PORT}, data in backend/.mongo-data`})`);
}

export async function disconnectDb() {
  await mongoose.disconnect();
}
