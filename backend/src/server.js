// Local server: `npm run dev` / `npm start`. On Vercel the same app runs from api/index.js.
import { config } from './config.js';
import { disconnectDb } from './db.js';
import { app, ready } from './app.js';

await ready();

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
