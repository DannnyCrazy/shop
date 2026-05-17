import { Hono } from 'hono';
import auth from './routes/auth';
import categories from './routes/categories';
import products from './routes/products';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', auth);
app.route('/api/categories', categories);
app.route('/api/products', products);

export default app;
