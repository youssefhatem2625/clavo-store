import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { generalApiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.isProd || env.IS_VERCEL) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'same-origin' },
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: env.COOKIE_SECURE ? [] : null,
        },
      },
    })
  );

  if (env.ALLOWED_ORIGINS.length > 0) {
    app.use(
      cors({
        origin(origin, cb) {
          if (!origin || env.ALLOWED_ORIGINS.includes(origin.replace(/\/+$/, ''))) {
            return cb(null, true);
          }
          return cb(null, false);
        },
        credentials: true,
      })
    );
  }

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '512kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.use('/api', generalApiLimiter);
  app.use('/api/manage/:secret', adminRoutes);
  app.use('/api', publicRoutes);
  app.use('/api/*', notFoundHandler);

  // Serve built React frontend locally / on traditional Node hosts (Vercel serves static CDN)
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (!env.IS_VERCEL && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '1h', index: false }));
    app.get('*', (_req, res) => {
      res.set('Cache-Control', 'no-store');
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        name: 'CLAVO Store API',
        status: 'running',
        hint: 'Run "npm run build" in client/ to serve the frontend from this server.',
      });
    });
    app.use(notFoundHandler);
  }

  app.use(errorHandler);
  return app;
}
