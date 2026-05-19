import { Context, Next } from 'hono'
import { jwtVerify } from 'jose'

function getJwtSecret(env: { JWT_SECRET?: string }) {
  return new TextEncoder().encode(env.JWT_SECRET || 'dev-secret-change-in-production')
}

export async function authMiddleware(c: Context, next: Next) {
  const token = c.req.header('Cookie')?.match(/token=([^;]+)/)?.[1]
  if (!token) {
    return c.json({ error: 'UNAUTHORIZED', message: '请先登录' }, 401)
  }
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(c.env))
    c.set('user', payload)
    await next()
  } catch {
    return c.json({ error: 'UNAUTHORIZED', message: '登录已过期' }, 401)
  }
}

export function adminMiddleware(c: Context, next: Next) {
  const user = c.get('user')
  if (user?.role !== 'admin') {
    return c.json({ error: 'FORBIDDEN', message: '无权限' }, 403)
  }
  return next()
}
