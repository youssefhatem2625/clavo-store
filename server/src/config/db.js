import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const globalCache = globalThis.__clavoMongoose || {
  conn: null,
  promise: null,
  seededPromise: null,
};
globalThis.__clavoMongoose = globalCache;

function isLoopbackOnlyDns() {
  const servers = dns.getServers();
  return servers.length > 0 && servers.every((s) => s === '127.0.0.1' || s === '::1');
}

async function openConnection() {
  if (env.MONGODB_URI.startsWith('mongodb+srv://') && isLoopbackOnlyDns()) {
    dns.setServers(['1.1.1.1', '8.8.8.8']);
    console.log('[db] Detected loopback-only DNS; using public DNS resolvers for mongodb+srv lookup.');
  }

  try {
    return await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
  } catch (err) {
    if (
      env.MONGODB_URI.startsWith('mongodb+srv://') &&
      /querySrv\s+(ECONNREFUSED|ETIMEOUT|ENOTFOUND)/i.test(err.message)
    ) {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
      console.log('[db] Retrying mongodb+srv connection with public DNS resolvers...');
      return await mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 10000,
      });
    }
    throw err;
  }
}

export async function connectDatabase() {
  mongoose.set('strictQuery', true);

  if (mongoose.connection.readyState === 1 && globalCache.conn) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    globalCache.promise = openConnection()
      .then((conn) => {
        globalCache.conn = conn;
        console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
        return conn;
      })
      .catch((err) => {
        globalCache.promise = null;
        throw err;
      });
  }

  return globalCache.promise;
}

export async function ensureSeeded(seedFn) {
  if (!globalCache.seededPromise) {
    globalCache.seededPromise = seedFn().catch((err) => {
      globalCache.seededPromise = null;
      throw err;
    });
  }
  return globalCache.seededPromise;
}
