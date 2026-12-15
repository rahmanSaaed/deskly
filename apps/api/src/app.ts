import { healthSchema, type Health } from '@deskly/shared';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/v1/health', (_req, res) => {
    const body: Health = healthSchema.parse({
      status: 'ok',
      service: 'deskly-api',
      time: new Date().toISOString(),
    });
    res.json(body);
  });

  app.use((_req, res) => {
    res.status(404).json({ error: { code: 'not_found', message: 'Route not found' } });
  });

  return app;
}
