import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedIfEmpty } from './utils/seed.js';
import { createApp } from './app.js';

async function start() {
  await connectDatabase();
  await seedIfEmpty();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`[server] CLAVO store running on http://localhost:${env.PORT}`);
    console.log(`[server] Mode: ${env.NODE_ENV}`);
    console.log('[server] Secret admin panel path is loaded from server/.env (ADMIN_ROUTE_SECRET).');
  });
}

start().catch((err) => {
  console.error('[startup failed]', err.message);
  process.exit(1);
});
