import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import products from '../src/routes/products';

function createMockD1(): D1Database {
  const statement = {
    all: () => Promise.resolve({ results: [] }),
    first: () => Promise.resolve(null),
    raw: () => Promise.resolve([]),
    run: () => Promise.resolve({ success: true, meta: { last_row_id: 1, changes: 1 } }),
    bind: () => statement,
  };
  return { prepare: () => statement } as unknown as D1Database;
}

function createApp() {
  const app = new Hono();
  app.route('/api/products', products);
  return app;
}

describe('GET /api/products', () => {
  it('returns paginated response', async () => {
    const app = createApp();
    const res = await app.request('/api/products', {}, { DB: createMockD1() });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toHaveProperty('items');
    expect(json).toHaveProperty('total');
  });

  it('returns 404 for unknown slug', async () => {
    const app = createApp();
    const res = await app.request('/api/products/nonexistent', {}, { DB: createMockD1() });
    expect(res.status).toBe(404);
  });

  it('returns 401 for POST without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/products', { method: 'POST' }, { DB: createMockD1() });
    expect(res.status).toBe(401);
  });
});
