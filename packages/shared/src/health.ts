import { z } from 'zod';

/**
 * Response of `GET /api/v1/health`.
 * Shared so the API validates what it sends and the web app validates what it receives.
 */
export const healthSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('deskly-api'),
  time: z.string().datetime(),
});

export type Health = z.infer<typeof healthSchema>;
