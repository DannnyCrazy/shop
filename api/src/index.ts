import { Hono } from 'hono';
import auth from './routes/auth';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', auth);

export default app;
