// `npm run db:stop` — cleanly shuts down the local MongoDB started by the API (port 27018).
import mongoose from 'mongoose';
import { LOCAL_PORT } from './db.js';

try {
  const conn = await mongoose.createConnection(`mongodb://127.0.0.1:${LOCAL_PORT}/admin`, {
    serverSelectionTimeoutMS: 2000,
  }).asPromise();
  await conn.db.admin().command({ shutdown: 1 }).catch(() => {}); // connection drops = success
  console.log('Local MongoDB stopped.');
} catch {
  console.log('Local MongoDB is not running.');
}
process.exit(0);
