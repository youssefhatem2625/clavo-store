import { connectDatabase, ensureSeeded } from '../server/src/config/db.js';
import { seedIfEmpty } from '../server/src/utils/seed.js';
import { createApp } from '../server/src/app.js';

const app = createApp();

export default async function handler(req, res) {
  try {
    await connectDatabase();
    await ensureSeeded(seedIfEmpty);
    return app(req, res);
  } catch (err) {
    console.error('[vercel handler error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Server temporarily unavailable.' });
    }
    return undefined;
  }
}
