import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { authMiddleware } from '../src/middleware/auth';

describe('auth middleware', () => {
  it('returns 401 when no cookie present', async () => {
    const app = new Hono();
    app.use('/api/*', authMiddleware);
    app.get('/api/protected', (c) => {
      const user = c.get('user');
      return c.json({ user });
    });

    const res = await app.request('/api/protected');
    expect(res.status).toBe(401);
  });
});
