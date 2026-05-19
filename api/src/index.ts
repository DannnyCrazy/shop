import { Hono } from 'hono'
import auth from './routes/auth'
import categories from './routes/categories'
import products from './routes/products'
import cart from './routes/cart'
import orders from './routes/orders'

type Bindings = {
  DB: D1Database
  CORS_ORIGINS?: string
  JWT_SECRET?: string
}

function resolveAllowedOrigin(origin: string | undefined, originsConfig?: string) {
  if (!origin) return null

  const allowedOrigins = new Set(
    (originsConfig || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  )

  return allowedOrigins.has(origin) ? origin : null
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('/api/*', async (c, next) => {
  const origin = c.req.header('Origin')
  const allowedOrigin = resolveAllowedOrigin(origin, c.env.CORS_ORIGINS)

  if (allowedOrigin) {
    c.header('Access-Control-Allow-Origin', allowedOrigin)
    c.header('Access-Control-Allow-Credentials', 'true')
    c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    c.header('Vary', 'Origin')
  }

  if (c.req.method === 'OPTIONS') {
    return c.body(null, 204)
  }

  await next()
})

app.get('/api/health', (c) => c.json({ ok: true }))
app.route('/api/auth', auth)
app.route('/api/categories', categories)
app.route('/api/products', products)
app.route('/api/cart', cart)
app.route('/api/orders', orders)

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: 'INTERNAL_ERROR', message: '服务器内部错误' }, 500)
})

export default app
