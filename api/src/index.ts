import { Hono } from 'hono';
import auth from './routes/auth';
import categories from './routes/categories';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', auth);
app.route('/api/categories', categories);

export default app;
