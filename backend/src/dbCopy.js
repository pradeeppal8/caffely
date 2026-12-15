/**
 * Copies every collection of the local database (127.0.0.1:27018/caffely) to another MongoDB,
 * e.g. MongoDB Atlas before going live:
 *
 *   npm run db:copy -- "mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/caffely"
 *
 * Collections that already exist in the target are replaced. The local database is only read.
 */
import mongoose from 'mongoose';
import { LOCAL_PORT } from './db.js';

const target = process.argv[2];
if (!target || !/^mongodb(\+srv)?:\/\//.test(target)) {
  console.error('Usage: npm run db:copy -- "<target MongoDB URI>"');
  process.exit(1);
}

const src = await mongoose.createConnection(`mongodb://127.0.0.1:${LOCAL_PORT}/caffely`).asPromise();
const dst = await mongoose.createConnection(target).asPromise();
try {
  const cols = (await src.db.listCollections().toArray()).filter(c => !c.name.startsWith('system.'));
  for (const { name } of cols) {
    const docs = await src.db.collection(name).find().toArray();
    const out = dst.db.collection(name);
    await out.deleteMany({});
    if (docs.length) await out.insertMany(docs, { ordered: false });
    for (const ix of await src.db.collection(name).indexes()) {
      if (ix.name === '_id_') continue;
      const { key, name: ixName, v, ns, ...options } = ix;
      await out.createIndex(key, { name: ixName, ...options }).catch(e => console.warn(`  index ${ixName}: ${e.message}`));
    }
    console.log(`${name}: ${docs.length} documents copied`);
  }
  console.log(`Done → ${dst.db.databaseName}`);
} finally {
  await src.close();
  await dst.close();
}
