import { describe, expect, it } from 'vitest';
import { healthSchema } from './health';

describe('healthSchema', () => {
  it('accepts a valid health response', () => {
    const result = healthSchema.safeParse({
      status: 'ok',
      service: 'deskly-api',
      time: new Date().toISOString(),
    });
    expect(result.success).toBe(true);
  });

  it('rejects an unknown status', () => {
    const result = healthSchema.safeParse({
      status: 'down',
      service: 'deskly-api',
      time: new Date().toISOString(),
    });
    expect(result.success).toBe(false);
  });
});
