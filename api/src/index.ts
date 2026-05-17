import { Hono } from 'hono';
import auth from './routes/auth';
import categories from './routes/categories';
import products from './routes/products';
import cart from './routes/cart';
import orders from './routes/orders';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', auth);
app.route('/api/categories', categories);
app.route('/api/products', products);
app.route('/api/cart', cart);
app.route('/api/orders', orders);

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'INTERNAL_ERROR', message: '服务器内部错误' }, 500);
});

export default app;
