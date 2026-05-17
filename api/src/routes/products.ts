import { Hono } from 'hono';
import { eq, like, and, sql } from 'drizzle-orm';
import { createDb } from '../db';
import { products } from '../db/schema';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = new Hono();

router.get('/', async (c) => {
  const db = createDb(c.env.DB);
  const page = parseInt(c.req.query('page') || '1');
  const q = c.req.query('q') || '';
  const categoryId = c.req.query('category_id') ? parseInt(c.req.query('category_id')!) : null;
  const limit = 20;
  const offset = (page - 1) * limit;

  let conditions = [];
  if (q) {
    conditions.push(like(products.name, `%${q}%`));
  }
  if (categoryId) {
    conditions.push(eq(products.category_id, categoryId));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const items = await db.select({
    id: products.id,
    name: products.name,
    slug: products.slug,
    price: products.price,
    image_url: products.image_url,
    category_id: products.category_id,
    sku: products.sku,
    stock: products.stock,
    created_at: products.created_at,
  }).from(products).where(where).limit(limit).offset(offset).all();

  const countResult = await db.select({ count: sql<number>`count(*)` }).from(products).where(where).get();
  const total = Number(countResult?.count || 0);

  return c.json({ items, total });
});

router.get('/:slug', async (c) => {
  const db = createDb(c.env.DB);
  const product = await db.select().from(products).where(eq(products.slug, c.req.param('slug'))).get();
  if (!product) {
    return c.json({ error: 'NOT_FOUND', message: '商品不存在' }, 404);
  }
  return c.json(product);
});

router.post('/', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const body = await c.req.json();
  const now = new Date().toISOString();
  const result = await db.insert(products).values({
    name: body.name,
    slug: body.slug,
    description: body.description || null,
    price: body.price,
    image_url: body.image_url || null,
    category_id: body.category_id,
    sku: body.sku,
    stock: body.stock || 0,
    created_at: now,
    updated_at: now,
  }).run();
  const product = await db.select().from(products).where(eq(products.id, Number(result.lastInsertRowid))).get();
  return c.json(product, 201);
});

router.put('/:id', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const existing = await db.select().from(products).where(eq(products.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '商品不存在' }, 404);
  }
  const body = await c.req.json();
  const now = new Date().toISOString();
  await db.update(products).set({ ...body, updated_at: now }).where(eq(products.id, id)).run();
  const updated = await db.select().from(products).where(eq(products.id, id)).get();
  return c.json(updated);
});

router.delete('/:id', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const existing = await db.select().from(products).where(eq(products.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '商品不存在' }, 404);
  }
  await db.delete(products).where(eq(products.id, id)).run();
  return c.body(null, 204);
});

export default router;
