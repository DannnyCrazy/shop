import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import categories from '../src/routes/categories';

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
  app.route('/api/categories', categories);
  return app;
}

describe('GET /api/categories', () => {
  it('returns 200 with array', async () => {
    const app = createApp();
    const res = await app.request('/api/categories', {}, { DB: createMockD1() });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(Array.isArray(json)).toBe(true);
  });

  it('returns 401 for POST without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/categories', { method: 'POST' }, { DB: createMockD1() });
    expect(res.status).toBe(401);
  });
});
