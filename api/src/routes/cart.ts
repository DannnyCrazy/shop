import { Hono } from 'hono';
import { eq, and } from 'drizzle-orm';
import { createDb } from '../db';
import { cartItems, products } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

const router = new Hono();
router.use('*', authMiddleware);

router.get('/', async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get('user');
  const items = await db.select({
    id: cartItems.id,
    quantity: cartItems.quantity,
    product: {
      id: products.id,
      name: products.name,
      slug: products.slug,
      price: products.price,
      image_url: products.image_url,
      stock: products.stock,
    },
  }).from(cartItems)
    .innerJoin(products, eq(cartItems.product_id, products.id))
    .where(eq(cartItems.user_id, user.id))
    .all();
  return c.json(items);
});

router.post('/items', async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get('user');
  const { product_id, quantity } = await c.req.json();

  const product = await db.select().from(products).where(eq(products.id, product_id)).get();
  if (!product) {
    return c.json({ error: 'NOT_FOUND', message: '商品不存在' }, 404);
  }

  const existing = await db.select().from(cartItems)
    .where(and(eq(cartItems.user_id, user.id), eq(cartItems.product_id, product_id)))
    .get();

  if (existing) {
    await db.update(cartItems).set({ quantity: existing.quantity + (quantity || 1) })
      .where(eq(cartItems.id, existing.id)).run();
    const updated = await db.select().from(cartItems).where(eq(cartItems.id, existing.id)).get();
    return c.json(updated);
  }

  const result = await db.insert(cartItems).values({ user_id: user.id, product_id, quantity: quantity || 1 }).run();
  const item = await db.select().from(cartItems).where(eq(cartItems.id, Number(result.lastInsertRowid))).get();
  return c.json(item, 201);
});

router.put('/items/:id', async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const user = c.get('user');
  const { quantity } = await c.req.json();
  const item = await db.select().from(cartItems)
    .where(and(eq(cartItems.id, id), eq(cartItems.user_id, user.id))).get();
  if (!item) {
    return c.json({ error: 'NOT_FOUND', message: '购物车项不存在' }, 404);
  }
  await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, id)).run();
  const updated = await db.select().from(cartItems).where(eq(cartItems.id, id)).get();
  return c.json(updated);
});

router.delete('/items/:id', async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const user = c.get('user');
  const item = await db.select().from(cartItems)
    .where(and(eq(cartItems.id, id), eq(cartItems.user_id, user.id))).get();
  if (!item) {
    return c.json({ error: 'NOT_FOUND', message: '购物车项不存在' }, 404);
  }
  await db.delete(cartItems).where(eq(cartItems.id, id)).run();
  return c.body(null, 204);
});

export default router;
