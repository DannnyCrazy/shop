import { Hono } from 'hono';
import { hash, compare } from 'bcryptjs';
import { SignJWT } from 'jose';
import { eq } from 'drizzle-orm';
import { createDb } from '../db';
import { users } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

const JWT_SECRET = new TextEncoder().encode('dev-secret-change-in-production');

async function setAuthCookie(c: any, payload: any) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
  c.header('Set-Cookie', `token=${token}; HttpOnly; Path=/; SameSite=Lax`);
}

const auth = new Hono();

auth.post('/register', async (c) => {
  const db = createDb(c.env.DB);
  const { email, password, name } = await c.req.json();

  if (!email || !password || !name) {
    return c.json({ error: 'VALIDATION_ERROR', message: '请填写所有字段' }, 400);
  }
  if (typeof password !== 'string' || password.length < 6) {
    return c.json({ error: 'VALIDATION_ERROR', message: '密码至少6位' }, 400);
  }

  const existing = await db.select().from(users).where(eq(users.email, email)).get();
  if (existing) {
    return c.json({ error: 'CONFLICT', message: '邮箱已注册' }, 409);
  }

  const password_hash = await hash(password, 10);
  const now = new Date().toISOString();
  const result = await db.insert(users).values({ email, password_hash, name, role: 'customer', created_at: now }).run();
  const user = await db.select().from(users).where(eq(users.id, Number(result.lastInsertRowid))).get();

  const tokenPayload = { id: user!.id, email: user!.email, role: user!.role };
  await setAuthCookie(c, tokenPayload);

  return c.json({ id: user!.id, email: user!.email, name: user!.name, role: user!.role }, 201);
});

auth.post('/login', async (c) => {
  const db = createDb(c.env.DB);
  const { email, password } = await c.req.json();

  if (!email || !password) {
    return c.json({ error: 'VALIDATION_ERROR', message: '请填写邮箱和密码' }, 400);
  }

  const user = await db.select().from(users).where(eq(users.email, email)).get();
  if (!user) {
    return c.json({ error: 'UNAUTHORIZED', message: '邮箱或密码错误' }, 401);
  }

  const valid = await compare(password, user.password_hash);
  if (!valid) {
    return c.json({ error: 'UNAUTHORIZED', message: '邮箱或密码错误' }, 401);
  }

  const tokenPayload = { id: user.id, email: user.email, role: user.role };
  await setAuthCookie(c, tokenPayload);

  return c.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

auth.post('/logout', (c) => {
  c.header('Set-Cookie', 'token=; HttpOnly; Path=/; Max-Age=0');
  return c.json({ ok: true });
});

auth.get('/me', authMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const payload = c.get('user');
  const user = await db.select().from(users).where(eq(users.id, payload.id)).get();
  if (!user) {
    return c.json({ error: 'UNAUTHORIZED', message: '用户不存在' }, 401);
  }
  return c.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

export default auth;
