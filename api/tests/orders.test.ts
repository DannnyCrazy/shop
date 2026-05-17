import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import orders from '../src/routes/orders';

function createApp() {
  const app = new Hono();
  app.route('/api/orders', orders);
  return app;
}

describe('POST /api/orders', () => {
  it('returns 401 without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/orders', { method: 'POST' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/orders', () => {
  it('returns 401 without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/orders');
    expect(res.status).toBe(401);
  });
});
