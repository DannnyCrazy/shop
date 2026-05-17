import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import cart from '../src/routes/cart';

function createApp() {
  const app = new Hono();
  app.route('/api/cart', cart);
  return app;
}

describe('GET /api/cart', () => {
  it('returns 401 without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/cart');
    expect(res.status).toBe(401);
  });
});
