import { Hono } from 'hono';
import { eq, and, desc } from 'drizzle-orm';
import { createDb } from '../db';
import { orders, orderItems, cartItems, products } from '../db/schema';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = new Hono();

// Create order from cart
router.post('/', authMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get('user');

  const items = await db.select({
    id: cartItems.id,
    product_id: cartItems.product_id,
    quantity: cartItems.quantity,
    price: products.price,
    stock: products.stock,
  }).from(cartItems)
    .innerJoin(products, eq(cartItems.product_id, products.id))
    .where(eq(cartItems.user_id, user.id))
    .all();

  if (items.length === 0) {
    return c.json({ error: 'VALIDATION_ERROR', message: '购物车为空' }, 400);
  }

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const now = new Date().toISOString();

  const orderResult = await db.insert(orders).values({
    user_id: user.id,
    status: 'pending',
    total_amount: totalAmount,
    created_at: now,
    updated_at: now,
  }).run();
  const orderId = Number(orderResult.lastInsertRowid);

  for (const item of items) {
    await db.insert(orderItems).values({
      order_id: orderId,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.price,
    }).run();
  }

  // Clear cart
  await db.delete(cartItems).where(eq(cartItems.user_id, user.id)).run();

  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
  return c.json(order, 201);
});

// User's orders
router.get('/', authMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get('user');
  const result = await db.select().from(orders)
    .where(eq(orders.user_id, user.id))
    .orderBy(desc(orders.created_at))
    .all();
  return c.json(result);
});

// Admin: all orders (must register before /:id to avoid param conflict)
router.get('/admin/all', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const status = c.req.query('status');
  const page = parseInt(c.req.query('page') || '1');
  const limit = 20;
  const offset = (page - 1) * limit;

  let result;
  if (status) {
    result = await db.select().from(orders)
      .where(eq(orders.status, status as any))
      .orderBy(desc(orders.created_at))
      .limit(limit).offset(offset).all();
  } else {
    result = await db.select().from(orders)
      .orderBy(desc(orders.created_at))
      .limit(limit).offset(offset).all();
  }
  return c.json({ items: result, total: result.length });
});

// Admin: update order status (must register before /:id)
router.put('/admin/:id/status', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const { status } = await c.req.json();

  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return c.json({ error: 'VALIDATION_ERROR', message: '无效的状态' }, 400);
  }

  const existing = await db.select().from(orders).where(eq(orders.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '订单不存在' }, 404);
  }

  const now = new Date().toISOString();
  await db.update(orders).set({ status, updated_at: now }).where(eq(orders.id, id)).run();
  const updated = await db.select().from(orders).where(eq(orders.id, id)).get();
  return c.json(updated);
});

// Order detail (with items)
router.get('/:id', authMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const user = c.get('user');
  const id = parseInt(c.req.param('id'));
  const order = await db.select().from(orders)
    .where(and(eq(orders.id, id), eq(orders.user_id, user.id))).get();
  if (!order) {
    return c.json({ error: 'NOT_FOUND', message: '订单不存在' }, 404);
  }
  const items = await db.select().from(orderItems).where(eq(orderItems.order_id, id)).all();
  return c.json({ ...order, items });
});

export default router;
