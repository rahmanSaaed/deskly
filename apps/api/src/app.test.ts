import { healthSchema } from '@deskly/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app';

describe('API', () => {
  const app = createApp({
    auth: { userIdFromToken: async () => null, getProfile: async () => null },
  });
  it('GET /api/v1/health returns a valid health response', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(healthSchema.safeParse(res.body).success).toBe(true);
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: 'not_found', message: 'Route not found' } });
  });
});
