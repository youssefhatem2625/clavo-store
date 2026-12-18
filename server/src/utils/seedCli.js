import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { seedIfEmpty } from './seed.js';

try {
  await connectDatabase();
  await seedIfEmpty();
  console.log('[seed] Done.');
} catch (err) {
  console.error('[seed] Failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
