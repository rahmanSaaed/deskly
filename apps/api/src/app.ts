import { healthSchema, type Health } from '@deskly/shared';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { AuthLookup } from './auth/auth-lookup';
import { currentUser, requireAuth } from './auth/middleware';
import { sendError } from './errors';

export interface AppDeps {
  auth: AuthLookup;
  webOrigin?: string;
}

export function createApp({ auth, webOrigin = 'http://localhost:5173' }: AppDeps): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: webOrigin }));
  app.use(express.json());

  app.get('/api/v1/health', (_req, res) => {
    const body: Health = healthSchema.parse({
      status: 'ok',
      service: 'deskly-api',
      time: new Date().toISOString(),
    });
    res.json(body);
  });

  app.get('/api/v1/me', requireAuth(auth), (_req, res) => {
    res.json(currentUser(res));
  });

  app.use((_req, res) => {
    sendError(res, 404, 'not_found', 'Route not found');
  });

  return app;
}
