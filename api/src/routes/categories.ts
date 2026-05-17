import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import { createDb } from '../db';
import { categories } from '../db/schema';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = new Hono();

router.get('/', async (c) => {
  const db = createDb(c.env.DB);
  const result = await db.select().from(categories).all();
  return c.json(result);
});

router.post('/', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const { name, slug, description } = await c.req.json();
  if (!name || !slug) {
    return c.json({ error: 'VALIDATION_ERROR', message: '请填写名称和标识' }, 400);
  }
  const now = new Date().toISOString();
  const result = await db.insert(categories).values({ name, slug, description: description || null, created_at: now }).run();
  const category = await db.select().from(categories).where(eq(categories.id, Number(result.lastInsertRowid))).get();
  return c.json(category, 201);
});

router.put('/:id', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const { name, slug, description } = await c.req.json();
  const existing = await db.select().from(categories).where(eq(categories.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '分类不存在' }, 404);
  }
  await db.update(categories).set({ name, slug, description }).where(eq(categories.id, id)).run();
  const updated = await db.select().from(categories).where(eq(categories.id, id)).get();
  return c.json(updated);
});

router.delete('/:id', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const existing = await db.select().from(categories).where(eq(categories.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '分类不存在' }, 404);
  }
  await db.delete(categories).where(eq(categories.id, id)).run();
  return c.body(null, 204);
});

export default router;
