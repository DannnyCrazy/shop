# 工业零部件商城 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an industrial parts B2B mall with customer storefront, admin panel, and REST API on Cloudflare Workers + D1.

**Architecture:** Three pnpm workspace projects — `api` (Hono Workers, D1/Drizzle, JWT auth), `store` (React/Vite/shadcn customer-facing SPA), `admin` (React/Vite/shadcn management SPA). Store and admin share the same API and auth system but are separate deployments.

**Tech Stack:** React 18, TypeScript, Vite, shadcn/ui, Tailwind CSS, React Router v7, Hono 4.x, Cloudflare D1, Drizzle ORM, JWT (HttpOnly cookie), pnpm workspace

---

## Task 1: Initialize pnpm workspace

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `.gitignore`

- [ ] **Step 1: Create root workspace package.json**

```bash
cd /Users/danny/code/shop
```

Create `package.json`:
```json
{
  "name": "parts-mall",
  "private": true,
  "scripts": {
    "dev:api": "pnpm --filter api dev",
    "dev:store": "pnpm --filter store dev",
    "dev:admin": "pnpm --filter admin dev"
  }
}
```

- [ ] **Step 2: Create pnpm-workspace.yaml**

```yaml
packages:
  - "api"
  - "store"
  - "admin"
```

- [ ] **Step 3: Create .gitignore**

```
node_modules
dist
.wrangler
*.log
.env
```

- [ ] **Step 4: Commit**

```bash
git add package.json pnpm-workspace.yaml .gitignore
git commit -m "chore: initialize pnpm workspace"
```

---

## Task 2: Scaffold API project (Hono + D1)

**Files:**
- Create: `api/package.json`
- Create: `api/tsconfig.json`
- Create: `api/wrangler.toml`
- Create: `api/src/index.ts`
- Create: `api/src/types.ts`

- [ ] **Step 1: Create api/package.json**

```json
{
  "name": "api",
  "private": true,
  "scripts": {
    "dev": "wrangler dev src/index.ts",
    "deploy": "wrangler deploy",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "wrangler d1 execute parts-mall-db --file=drizzle/migrations/*.sql --local",
    "test": "vitest run"
  },
  "dependencies": {
    "hono": "^4.0.0",
    "drizzle-orm": "^0.33.0",
    "@libsql/client": "^0.6.0",
    "bcryptjs": "^2.4.3",
    "jose": "^5.2.0"
  },
  "devDependencies": {
    "@cloudflare/workers-types": "^4.20250303.0",
    "wrangler": "^3.78.0",
    "drizzle-kit": "^0.24.0",
    "vitest": "^2.0.0",
    "typescript": "^5.5.0"
  }
}
```

- [ ] **Step 2: Create api/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "types": ["@cloudflare/workers-types"]
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create api/wrangler.toml**

```toml
name = "parts-mall-api"
compatibility_date = "2025-01-01"

[[d1_databases]]
binding = "DB"
database_name = "parts-mall-db"
database_id = "local-dev"
```

- [ ] **Step 4: Create api/src/types.ts**

```typescript
export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: 'customer' | 'admin';
  name: string;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number;
  sku: string;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export type ApiError = {
  error: string;
  message: string;
};
```

- [ ] **Step 5: Create api/src/index.ts (minimal)**

```typescript
import { Hono } from 'hono';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));

export default app;
```

- [ ] **Step 6: Install & verify**

```bash
cd /Users/danny/code/shop && pnpm install
cd api && npx wrangler dev src/index.ts
# HIT Ctrl+C after confirming it starts
```

- [ ] **Step 7: Commit**

```bash
git add api/package.json api/tsconfig.json api/wrangler.toml api/src/index.ts api/src/types.ts pnpm-lock.yaml
git commit -m "feat: scaffold API project with Hono"
```

---

## Task 3: Scaffold store project (React + Vite + shadcn)

**Files:**
- Create: `store/package.json`
- Create: `store/vite.config.ts`
- Create: `store/tsconfig.json`
- Create: `store/tsconfig.app.json`
- Create: `store/postcss.config.js`
- Create: `store/tailwind.config.ts`
- Create: `store/index.html`
- Create: `store/src/main.tsx`
- Create: `store/src/App.tsx`
- Create: `store/src/index.css`
- Create: `store/components.json`
- Create: `store/src/lib/utils.ts`

- [ ] **Step 1: Scaffold with Vite**

```bash
cd /Users/danny/code/shop
pnpm create vite store --template react-ts
cd store && pnpm install
```

- [ ] **Step 2: Add dependencies**

```bash
cd /Users/danny/code/shop/store
pnpm add react-router-dom tailwindcss @tailwindcss/vite postcss
pnpm add -D @types/react @types/react-dom
```

- [ ] **Step 3: Configure Tailwind via Vite plugin**

Create `store/vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
});
```

- [ ] **Step 4: Create store/src/index.css**

```css
@import "tailwindcss";

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
  }
}
```

- [ ] **Step 5: Create store/src/lib/utils.ts**

```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

```bash
pnpm add clsx tailwind-merge
```

- [ ] **Step 6: Initialize shadcn**

```bash
cd /Users/danny/code/shop/store
pnpm dlx shadcn@latest init
# Accept defaults
```

Select these options when prompted:
- Style: Default
- Base color: Neutral
- CSS variables: Yes

- [ ] **Step 7: Create minimal App.tsx**

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function HomePage() {
  return <div className="p-8 text-center text-xl">零部件商城</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 8: Verify dev server starts**

```bash
cd /Users/danny/code/shop/store && pnpm dev
# Open http://localhost:5173, confirm page renders, then Ctrl+C
```

- [ ] **Step 9: Commit**

```bash
cd /Users/danny/code/shop
git add store/ pnpm-lock.yaml
git commit -m "feat: scaffold store project with React + Vite + shadcn"
```

---

## Task 4: Scaffold admin project

Follow the same steps as Task 3, but for the `admin` directory.

**Files:**
- Create: `admin/` — same structure as `store/`

- [ ] **Step 1: Scaffold with Vite**

```bash
cd /Users/danny/code/shop
pnpm create vite admin --template react-ts
cd admin && pnpm install
pnpm add react-router-dom tailwindcss @tailwindcss/vite postcss clsx tailwind-merge
pnpm add -D @types/react @types/react-dom
```

- [ ] **Step 2: Create admin/vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
});
```

- [ ] **Step 3: Create admin/src/index.css** (same as store)

```css
@import "tailwindcss";

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
  }
}
```

- [ ] **Step 4: Create admin/src/lib/utils.ts** (same cn utility as store)

- [ ] **Step 5: Initialize shadcn**

```bash
cd /Users/danny/code/shop/admin
pnpm dlx shadcn@latest init
```

- [ ] **Step 6: Create admin/src/App.tsx**

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function DashboardPage() {
  return <div className="p-8 text-center text-xl">管理后台</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **Step 7: Verify and commit**

```bash
cd /Users/danny/code/shop/admin && pnpm dev
# Confirm it starts, then Ctrl+C

cd /Users/danny/code/shop
git add admin/ pnpm-lock.yaml
git commit -m "feat: scaffold admin project"
```

---

## Task 5: Set up D1 database and Drizzle schemas

**Files:**
- Create: `api/src/db/schema.ts`
- Create: `api/src/db/index.ts`
- Create: `api/drizzle.config.ts`

- [ ] **Step 1: Create api/drizzle.config.ts**

```typescript
import type { Config } from 'drizzle-kit';

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: 'local',
    databaseId: 'local-dev',
    token: 'local',
  },
} satisfies Config;
```

- [ ] **Step 2: Create api/src/db/schema.ts**

```typescript
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  password_hash: text('password_hash').notNull(),
  role: text('role', { enum: ['customer', 'admin'] }).notNull().default('customer'),
  name: text('name').notNull(),
  created_at: text('created_at').notNull(),
});

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  created_at: text('created_at').notNull(),
});

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  price: integer('price').notNull(),
  image_url: text('image_url'),
  category_id: integer('category_id').references(() => categories.id),
  sku: text('sku').notNull(),
  stock: integer('stock').notNull().default(0),
  created_at: text('created_at').notNull(),
  updated_at: text('updated_at').notNull(),
});

export const cartItems = sqliteTable('cart_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  user_id: integer('user_id').notNull().references(() => users.id),
  product_id: integer('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull().default(1),
});

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  user_id: integer('user_id').notNull().references(() => users.id),
  status: text('status', { enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] })
    .notNull().default('pending'),
  total_amount: integer('total_amount').notNull(),
  created_at: text('created_at').notNull(),
  updated_at: text('updated_at').notNull(),
});

export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  order_id: integer('order_id').notNull().references(() => orders.id),
  product_id: integer('product_id').notNull().references(() => products.id),
  quantity: integer('quantity').notNull(),
  unit_price: integer('unit_price').notNull(),
});
```

- [ ] **Step 3: Create api/src/db/index.ts**

```typescript
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

export function createDb(d1: D1Database) {
  return drizzle(d1, { schema });
}

export type DbClient = ReturnType<typeof createDb>;
```

- [ ] **Step 4: Generate initial migration**

```bash
cd /Users/danny/code/shop/api && npx drizzle-kit generate
```

- [ ] **Step 5: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/db/ api/drizzle.config.ts api/drizzle/
git commit -m "feat: add Drizzle schema and initial migration"
```

---

## Task 6: Implement auth routes (register, login, logout, me)

**Files:**
- Create: `api/src/routes/auth.ts`
- Create: `api/src/middleware/auth.ts`
- Modify: `api/src/index.ts`
- Create: `api/tests/auth.test.ts`

- [ ] **Step 1: Write auth middleware test**

Create `api/tests/auth.test.ts`:
```typescript
import { describe, it, expect, beforeAll } from 'vitest';
import { Hono } from 'hono';
import { authMiddleware } from '../src/middleware/auth';

describe('auth middleware', () => {
  it('returns 401 when no cookie present', async () => {
    const app = new Hono();
    app.use('/api/*', authMiddleware);
    app.get('/api/protected', (c) => {
      const user = c.get('user');
      return c.json({ user });
    });

    const res = await app.request('/api/protected');
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/auth.test.ts
# Expected: FAIL — authMiddleware not found
```

- [ ] **Step 3: Create api/src/middleware/auth.ts**

```typescript
import { Context, Next } from 'hono';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  'dev-secret-change-in-production'
);

export async function authMiddleware(c: Context, next: Next) {
  const token = c.req.header('Cookie')?.match(/token=([^;]+)/)?.[1];
  if (!token) {
    return c.json({ error: 'UNAUTHORIZED', message: '请先登录' }, 401);
  }
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    c.set('user', payload);
    await next();
  } catch {
    return c.json({ error: 'UNAUTHORIZED', message: '登录已过期' }, 401);
  }
}

export function adminMiddleware(c: Context, next: Next) {
  const user = c.get('user');
  if (user?.role !== 'admin') {
    return c.json({ error: 'FORBIDDEN', message: '无权限' }, 403);
  }
  return next();
}
```

- [ ] **Step 4: Run auth middleware test to verify pass**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/auth.test.ts
# Expected: PASS
```

- [ ] **Step 5: Write auth routes test**

Add to `api/tests/auth.test.ts`:
```typescript
import { authRoutes } from '../src/routes/auth';

function createTestApp() {
  const app = new Hono();
  app.route('/api/auth', authRoutes);
  return app;
}

describe('POST /api/auth/register', () => {
  it('returns 400 for missing email', async () => {
    const app = createTestApp();
    const res = await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: '123456', name: 'Test' }),
    });
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe('VALIDATION_ERROR');
  });

  it('returns 400 for short password', async () => {
    const app = createTestApp();
    const res = await app.request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com', password: '12', name: 'Test' }),
    });
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 6: Run test to verify failure**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/auth.test.ts
# Expected: FAIL — authRoutes not found
```

- [ ] **Step 7: Create api/src/routes/auth.ts**

```typescript
import { Hono } from 'hono';
import { hash, compare } from 'bcryptjs';
import { SignJWT } from 'jose';
import { eq } from 'drizzle-orm';
import { createDb } from '../db';
import { users } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

const JWT_SECRET = new TextEncoder().encode('dev-secret-change-in-production');

function setAuthCookie(c: any, payload: any) {
  const token = new SignJWT(payload)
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
  setAuthCookie(c, tokenPayload);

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
  setAuthCookie(c, tokenPayload);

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
```

- [ ] **Step 8: Wire auth routes into index.ts**

Update `api/src/index.ts`:
```typescript
import { Hono } from 'hono';
import auth from './routes/auth';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', auth);

export default app;
```

- [ ] **Step 9: Run auth tests**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/auth.test.ts
# Expected: validation tests PASS
```

- [ ] **Step 10: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/routes/auth.ts api/src/middleware/auth.ts api/src/index.ts api/tests/auth.test.ts
git commit -m "feat: implement auth routes with JWT"
```

---

## Task 7: Implement categories routes

**Files:**
- Create: `api/src/routes/categories.ts`
- Create: `api/tests/categories.test.ts`
- Modify: `api/src/index.ts`

- [ ] **Step 1: Write categories test**

Create `api/tests/categories.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import categories from '../src/routes/categories';

function createApp() {
  const app = new Hono();
  app.route('/api/categories', categories);
  return app;
}

describe('GET /api/categories', () => {
  it('returns 200 with array', async () => {
    const app = createApp();
    const res = await app.request('/api/categories');
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(Array.isArray(json)).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/categories.test.ts
# Expected: FAIL
```

- [ ] **Step 3: Create api/src/routes/categories.ts**

```typescript
import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import { createDb } from '../db';
import { categories } from '../db/schema';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = new Hono();

router.get('/', async (c) => {
  const db = createDb(c.env.DB);
  const result = await db.select().from(categories).all();
  return c.json(result);
});

router.post('/', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const { name, slug, description } = await c.req.json();
  if (!name || !slug) {
    return c.json({ error: 'VALIDATION_ERROR', message: '请填写名称和标识' }, 400);
  }
  const now = new Date().toISOString();
  const result = await db.insert(categories).values({ name, slug, description: description || null, created_at: now }).run();
  const category = await db.select().from(categories).where(eq(categories.id, Number(result.lastInsertRowid))).get();
  return c.json(category, 201);
});

router.put('/:id', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const { name, slug, description } = await c.req.json();
  const existing = await db.select().from(categories).where(eq(categories.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '分类不存在' }, 404);
  }
  await db.update(categories).set({ name, slug, description }).where(eq(categories.id, id)).run();
  const updated = await db.select().from(categories).where(eq(categories.id, id)).get();
  return c.json(updated);
});

router.delete('/:id', authMiddleware, adminMiddleware, async (c) => {
  const db = createDb(c.env.DB);
  const id = parseInt(c.req.param('id'));
  const existing = await db.select().from(categories).where(eq(categories.id, id)).get();
  if (!existing) {
    return c.json({ error: 'NOT_FOUND', message: '分类不存在' }, 404);
  }
  await db.delete(categories).where(eq(categories.id, id)).run();
  return c.body(null, 204);
});

export default router;
```

- [ ] **Step 4: Wire into index.ts**

Update `api/src/index.ts`:
```typescript
import { Hono } from 'hono';
import auth from './routes/auth';
import categories from './routes/categories';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api/auth', auth);
app.route('/api/categories', categories);

export default app;
```

- [ ] **Step 5: Run test to verify pass**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/categories.test.ts
# Expected: PASS
```

- [ ] **Step 6: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/routes/categories.ts api/src/index.ts api/tests/categories.test.ts
git commit -m "feat: implement categories CRUD routes"
```

---

## Task 8: Implement products routes

**Files:**
- Create: `api/src/routes/products.ts`
- Create: `api/tests/products.test.ts`
- Modify: `api/src/index.ts`

- [ ] **Step 1: Write products test**

Create `api/tests/products.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import products from '../src/routes/products';

function createApp() {
  const app = new Hono();
  app.route('/api/products', products);
  return app;
}

describe('GET /api/products', () => {
  it('returns paginated response', async () => {
    const app = createApp();
    const res = await app.request('/api/products');
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toHaveProperty('items');
    expect(json).toHaveProperty('total');
  });
});
```

- [ ] **Step 2: Run test to verify failure**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/products.test.ts
# Expected: FAIL
```

- [ ] **Step 3: Create api/src/routes/products.ts**

```typescript
import { Hono } from 'hono';
import { eq, like, and, sql } from 'drizzle-orm';
import { createDb } from '../db';
import { products, categories } from '../db/schema';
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
```

- [ ] **Step 4: Wire into index.ts**

```typescript
// add: import products from './routes/products';
// add: app.route('/api/products', products);
```

- [ ] **Step 5: Run test to verify pass**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/products.test.ts
# Expected: PASS
```

- [ ] **Step 6: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/routes/products.ts api/src/index.ts api/tests/products.test.ts
git commit -m "feat: implement products CRUD routes with search"
```

---

## Task 9: Implement cart routes

**Files:**
- Create: `api/src/routes/cart.ts`
- Create: `api/tests/cart.test.ts`
- Modify: `api/src/index.ts`

- [ ] **Step 1: Write cart test**

Create `api/tests/cart.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import cart from '../src/routes/cart';

function createApp() {
  const app = new Hono();
  app.route('/api/cart', cart);
  return app;
}

describe('GET /api/cart', () => {
  it('returns 401 without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/cart');
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

- [ ] **Step 3: Create api/src/routes/cart.ts**

```typescript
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
```

- [ ] **Step 4: Wire into index.ts and run test**

- [ ] **Step 5: Commit**

```bash
git add api/src/routes/cart.ts api/src/index.ts api/tests/cart.test.ts
git commit -m "feat: implement cart routes"
```

---

## Task 10: Implement orders routes

**Files:**
- Create: `api/src/routes/orders.ts`
- Create: `api/tests/orders.test.ts`
- Modify: `api/src/index.ts`

- [ ] **Step 1: Write orders test**

Create `api/tests/orders.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import orders from '../src/routes/orders';

function createApp() {
  const app = new Hono();
  app.route('/api/orders', orders);
  return app;
}

describe('POST /api/orders', () => {
  it('returns 401 without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/orders', { method: 'POST' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/orders', () => {
  it('returns 401 without auth', async () => {
    const app = createApp();
    const res = await app.request('/api/orders');
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Run test to verify failure**

- [ ] **Step 3: Create api/src/routes/orders.ts**

```typescript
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

// Order detail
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

// Admin: all orders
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

// Admin: update order status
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

export default router;
```

- [ ] **Step 4: Wire into index.ts**

Update `api/src/index.ts`:
```typescript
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

export default app;
```

- [ ] **Step 5: Run test to verify pass**

```bash
cd /Users/danny/code/shop/api && npx vitest run tests/orders.test.ts
# Expected: PASS
```

- [ ] **Step 6: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/routes/orders.ts api/src/index.ts api/tests/orders.test.ts
git commit -m "feat: implement orders routes"
```

---

## Task 11: Add API error handler

**Files:**
- Modify: `api/src/index.ts`

- [ ] **Step 1: Add global error handler**

Update `api/src/index.ts` to add error handler after all routes:
```typescript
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
```

- [ ] **Step 2: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/index.ts
git commit -m "feat: add global error handler to API"
```

---

## Task 12: Build store layout and navigation

**Files:**
- Create: `store/src/components/layout/StoreLayout.tsx`
- Create: `store/src/lib/api.ts`
- Create: `store/src/hooks/useAuth.tsx`
- Modify: `store/src/App.tsx`
- Create: `store/src/pages/HomePage.tsx`

- [ ] **Step 1: Add shadcn components**

```bash
cd /Users/danny/code/shop/store
pnpm dlx shadcn@latest add button input badge sheet dropdown-menu avatar
```

- [ ] **Step 2: Create api client**

Create `store/src/lib/api.ts`:
```typescript
const BASE = '/api';

export interface ApiError {
  error: string;
  message: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    if (res.status === 401) {
      window.location.href = '/login';
    }
    const err = await res.json().catch(() => ({ error: 'UNKNOWN', message: '未知错误' }));
    throw err as ApiError;
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
```

- [ ] **Step 3: Create useAuth hook**

Create `store/src/hooks/useAuth.tsx`:
```typescript
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<User>('/auth/me').then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const u = await api.post<User>('/auth/login', { email, password });
    setUser(u);
  };

  const register = async (email: string, password: string, name: string) => {
    const u = await api.post<User>('/auth/register', { email, password, name });
    setUser(u);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
```

- [ ] **Step 4: Create StoreLayout**

Create `store/src/components/layout/StoreLayout.tsx`:
```typescript
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = `/?q=${encodeURIComponent(search)}`;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/" className="text-xl font-bold">零部件商城</Link>
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <Input
              placeholder="搜索零部件..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
          <Link to="/cart">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
            </Button>
          </Link>
          {user ? (
            <>
              <Link to="/orders"><Button variant="ghost">我的订单</Button></Link>
              <Button variant="outline" onClick={logout}>退出</Button>
            </>
          ) : (
            <Link to="/login"><Button>登录</Button></Link>
          )}
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        <Outlet />
      </main>
      <footer className="border-t py-8 text-center text-sm text-gray-500">
        &copy; 2026 零部件商城
      </footer>
    </div>
  );
}
```

- [ ] **Step 5: Update App.tsx with routes**

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import StoreLayout from '@/components/layout/StoreLayout';

function HomePage() {
  return <div className="text-center text-xl py-20">欢迎来到零部件商城</div>;
}
function LoginPage() {
  return <div className="text-center py-20">登录页面</div>;
}
function RegisterPage() {
  return <div className="text-center py-20">注册页面</div>;
}
function CartPage() {
  return <div className="text-center py-20">购物车</div>;
}
function OrdersPage() {
  return <div className="text-center py-20">订单列表</div>;
}
function OrderDetailPage() {
  return <div className="text-center py-20">订单详情</div>;
}
function ProductDetailPage() {
  return <div className="text-center py-20">商品详情</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

- [ ] **Step 6: Verify and commit**

```bash
cd /Users/danny/code/shop/store && pnpm dev
# Confirm all routes render, then Ctrl+C

cd /Users/danny/code/shop
git add store/src/
git commit -m "feat: add store layout, auth hook, and routing"
```

---

## Task 13: Build store product listing page (HomePage)

**Files:**
- Create: `store/src/api/products.ts`
- Create: `store/src/api/categories.ts`
- Modify: `store/src/pages/HomePage.tsx` (replace placeholder)
- Create: `store/src/components/features/ProductCard.tsx`

- [ ] **Step 1: Add shadcn card and badge**

```bash
cd /Users/danny/code/shop/store
pnpm dlx shadcn@latest add card badge skeleton
```

- [ ] **Step 2: Create product API**

Create `store/src/api/products.ts`:
```typescript
import { api } from '@/lib/api';

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number;
  sku: string;
  stock: number;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
}

export async function fetchProducts(params: { q?: string; category_id?: number; page?: number }) {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('q', params.q);
  if (params.category_id) searchParams.set('category_id', String(params.category_id));
  if (params.page) searchParams.set('page', String(params.page));
  return api.get<ProductListResponse>(`/products?${searchParams.toString()}`);
}

export async function fetchProduct(slug: string) {
  return api.get<Product>(`/products/${slug}`);
}
```

- [ ] **Step 3: Create categories API**

Create `store/src/api/categories.ts`:
```typescript
import { api } from '@/lib/api';

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export async function fetchCategories() {
  return api.get<Category[]>('/categories');
}
```

- [ ] **Step 4: Create ProductCard**

Create `store/src/components/features/ProductCard.tsx`:
```typescript
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import type { Product } from '@/api/products';

export default function ProductCard({ product }: { product: Product }) {
  const yuan = (product.price / 100).toFixed(2);
  return (
    <Link to={`/products/${product.slug}`}>
      <Card className="hover:shadow-lg transition-shadow h-full">
        <CardContent className="p-4">
          <div className="aspect-square bg-gray-100 rounded mb-4 flex items-center justify-center text-gray-400">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded" />
            ) : (
              <span className="text-4xl">🔩</span>
            )}
          </div>
          <h3 className="font-medium truncate">{product.name}</h3>
          <p className="text-sm text-gray-500 mt-1">{product.sku}</p>
        </CardContent>
        <CardFooter className="px-4 pb-4 pt-0">
          <span className="text-lg font-bold text-red-600">&yen;{yuan}</span>
        </CardFooter>
      </Card>
    </Link>
  );
}
```

- [ ] **Step 5: Rewrite HomePage**

Rewrite `store/src/pages/HomePage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, type Product } from '@/api/products';
import { fetchCategories, type Category } from '@/api/categories';
import ProductCard from '@/components/features/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeCategory = searchParams.get('category_id') ? Number(searchParams.get('category_id')) : null;
  const q = searchParams.get('q') || '';

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchProducts({ q, category_id: activeCategory ?? undefined })
      .then((res) => setProducts(res.items))
      .catch((e) => setError(e.message || '加载失败'))
      .finally(() => setLoading(false));
  }, [q, activeCategory]);

  return (
    <div className="flex gap-8">
      <aside className="w-48 shrink-0">
        <h3 className="font-medium mb-3">分类</h3>
        <div className="flex flex-col gap-2">
          <Badge
            variant={activeCategory === null ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setSearchParams(q ? { q } : {})}
          >
            全部
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={activeCategory === cat.id ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => {
                const params: Record<string, string> = { category_id: String(cat.id) };
                if (q) params.q = q;
                setSearchParams(params);
              }}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      </aside>
      <div className="flex-1">
        {error && <div className="text-red-500 mb-4">{error}</div>}
        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-gray-500">暂无商品</div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Verify and commit**

```bash
cd /Users/danny/code/shop/store && pnpm dev
# Confirm product listing renders

cd /Users/danny/code/shop
git add store/src/
git commit -m "feat: implement store product listing page"
```

---

## Task 14: Build store product detail page

**Files:**
- Modify: `store/src/pages/ProductDetailPage.tsx` (replace placeholder)

- [ ] **Step 1: Rewrite ProductDetailPage**

Rewrite `store/src/pages/ProductDetailPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProduct, type Product } from '@/api/products';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchProduct(slug)
      .then(setProduct)
      .catch((e) => setError(e.message || '加载失败'))
      .finally(() => setLoading(false));
  }, [slug]);

  const addToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    try {
      await api.post('/cart/items', { product_id: product!.id, quantity });
      navigate('/cart');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Skeleton className="h-96" />;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!product) return <div className="text-gray-500">商品不存在</div>;

  const yuan = (product.price / 100).toFixed(2);

  return (
    <div className="flex gap-8">
      <div className="w-96 aspect-square bg-gray-100 rounded flex items-center justify-center text-6xl">
        🔩
      </div>
      <div className="flex-1">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-sm text-gray-500 mt-2">SKU: {product.sku}</p>
        <p className="text-3xl font-bold text-red-600 mt-4">&yen;{yuan}</p>
        <p className="text-sm text-gray-500 mt-1">库存: {product.stock}</p>
        {product.description && (
          <p className="mt-4 text-gray-700">{product.description}</p>
        )}
        <div className="flex items-center gap-4 mt-8">
          <Input
            type="number"
            min={1}
            max={product.stock}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-24"
          />
          <Button onClick={addToCart} disabled={adding || product.stock === 0}>
            {adding ? '添加中...' : product.stock === 0 ? '已售罄' : '加入购物车'}
          </Button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd /Users/danny/code/shop
git add store/src/pages/ProductDetailPage.tsx
git commit -m "feat: implement product detail page"
```

---

## Task 15: Build store cart page

**Files:**
- Modify: `store/src/pages/CartPage.tsx` (replace placeholder)
- Create: `store/src/api/cart.ts`

- [ ] **Step 1: Add shadcn table**

```bash
cd /Users/danny/code/shop/store
pnpm dlx shadcn@latest add table
```

- [ ] **Step 2: Create cart API**

Create `store/src/api/cart.ts`:
```typescript
import { api } from '@/lib/api';

export interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    image_url: string | null;
    stock: number;
  };
}

export async function fetchCart() {
  return api.get<CartItem[]>('/cart');
}

export async function updateCartItem(id: number, quantity: number) {
  return api.put(`/cart/items/${id}`, { quantity });
}

export async function removeCartItem(id: number) {
  return api.delete(`/cart/items/${id}`);
}

export async function checkout() {
  return api.post('/orders');
}
```

- [ ] **Step 3: Rewrite CartPage**

Rewrite `store/src/pages/CartPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { fetchCart, updateCartItem, removeCartItem, checkout, type CartItem } from '@/api/cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchCart().then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [user, navigate]);

  const handleQuantity = async (id: number, qty: number) => {
    if (qty < 1) return;
    await updateCartItem(id, qty);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const handleRemove = async (id: number) => {
    await removeCartItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      await checkout();
      navigate('/orders');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCheckingOut(false);
    }
  };

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  if (loading) return <div className="text-center py-20">加载中...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">购物车是空的</p>
        <Button className="mt-4" onClick={() => navigate('/')}>去逛逛</Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">购物车</h1>
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">商品</th>
            <th className="py-3">单价</th>
            <th className="py-3">数量</th>
            <th className="py-3">小计</th>
            <th className="py-3"></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="py-4">{item.product.name}</td>
              <td className="py-4">&yen;{(item.product.price / 100).toFixed(2)}</td>
              <td className="py-4">
                <Input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => handleQuantity(item.id, Number(e.target.value))}
                  className="w-20"
                />
              </td>
              <td className="py-4">&yen;{(item.product.price * item.quantity / 100).toFixed(2)}</td>
              <td className="py-4">
                <Button variant="ghost" size="icon" onClick={() => handleRemove(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end mt-6 gap-4 items-center">
        <span className="text-lg">
          合计: <span className="text-2xl font-bold text-red-600">&yen;{(total / 100).toFixed(2)}</span>
        </span>
        <Button size="lg" onClick={handleCheckout} disabled={checkingOut}>
          {checkingOut ? '下单中...' : '提交订单'}
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
cd /Users/danny/code/shop
git add store/src/pages/CartPage.tsx store/src/api/cart.ts
git commit -m "feat: implement cart page"
```

---

## Task 16: Build store auth pages (login, register)

**Files:**
- Modify: `store/src/pages/LoginPage.tsx` (replace placeholder)
- Modify: `store/src/pages/RegisterPage.tsx` (replace placeholder)

- [ ] **Step 1: Rewrite LoginPage**

Rewrite `store/src/pages/LoginPage.tsx`:
```typescript
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (e: any) {
      setError(e.message || '登录失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <Card>
        <CardHeader>
          <CardTitle>登录</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <Input type="email" placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input type="password" placeholder="密码" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <Button type="submit" disabled={submitting}>
              {submitting ? '登录中...' : '登录'}
            </Button>
            <p className="text-sm text-center text-gray-500">
              还没有账号？<Link to="/register" className="text-blue-600">注册</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite RegisterPage**

Rewrite `store/src/pages/RegisterPage.tsx`:
```typescript
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RegisterPage() {
  const { register: doRegister } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await doRegister(email, password, name);
      navigate('/');
    } catch (e: any) {
      setError(e.message || '注册失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <Card>
        <CardHeader>
          <CardTitle>注册</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <Input type="text" placeholder="姓名" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input type="email" placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input type="password" placeholder="密码（至少6位）" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
            <Button type="submit" disabled={submitting}>
              {submitting ? '注册中...' : '注册'}
            </Button>
            <p className="text-sm text-center text-gray-500">
              已有账号？<Link to="/login" className="text-blue-600">登录</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
cd /Users/danny/code/shop
git add store/src/pages/LoginPage.tsx store/src/pages/RegisterPage.tsx
git commit -m "feat: implement login and register pages"
```

---

## Task 17: Build store orders pages

**Files:**
- Modify: `store/src/pages/OrdersPage.tsx` (replace placeholder)
- Modify: `store/src/pages/OrderDetailPage.tsx` (replace placeholder)
- Create: `store/src/api/orders.ts`

- [ ] **Step 1: Create orders API**

Create `store/src/api/orders.ts`:
```typescript
import { api } from '@/lib/api';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export async function fetchOrders() {
  return api.get<Order[]>('/orders');
}

export async function fetchOrder(id: number) {
  return api.get<Order>(`/orders/${id}`);
}
```

- [ ] **Step 2: Rewrite OrdersPage**

Rewrite `store/src/pages/OrdersPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, type Order } from '@/api/orders';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  pending: '待处理',
  confirmed: '已确认',
  shipped: '已发货',
  delivered: '已完成',
  cancelled: '已取消',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders().then(setOrders).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20">加载中...</div>;

  if (orders.length === 0) {
    return <div className="text-center py-20 text-gray-500">暂无订单</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的订单</h1>
      <div className="flex flex-col gap-4">
        {orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className="block border rounded-lg p-4 hover:shadow transition-shadow">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-sm text-gray-500">订单 #{order.id}</span>
                <span className="ml-4 text-sm text-gray-400">{new Date(order.created_at).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline">{statusLabels[order.status] || order.status}</Badge>
                <span className="font-bold text-red-600">&yen;{(order.total_amount / 100).toFixed(2)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Rewrite OrderDetailPage**

Rewrite `store/src/pages/OrderDetailPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchOrder, type Order } from '@/api/orders';

const statusLabels: Record<string, string> = {
  pending: '待处理', confirmed: '已确认', shipped: '已发货',
  delivered: '已完成', cancelled: '已取消',
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchOrder(Number(id)).then(setOrder).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-20">加载中...</div>;
  if (!order) return <div className="text-gray-500">订单不存在</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">订单 #{order.id}</h1>
      <p className="text-sm text-gray-500 mb-6">
        状态: {statusLabels[order.status]} | 下单时间: {new Date(order.created_at).toLocaleString()}
      </p>
      {order.items && (
        <div className="flex flex-col gap-4 mb-6">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between border-b pb-2">
              <span>商品 #{item.product_id} x {item.quantity}</span>
              <span>&yen;{(item.unit_price / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
      <div className="text-right text-2xl font-bold text-red-600">
        合计: &yen;{(order.total_amount / 100).toFixed(2)}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
cd /Users/danny/code/shop
git add store/src/pages/OrdersPage.tsx store/src/pages/OrderDetailPage.tsx store/src/api/orders.ts
git commit -m "feat: implement orders pages in store"
```

---

## Task 18: Build admin layout and routing

**Files:**
- Create: `admin/src/components/layout/AdminLayout.tsx`
- Create: `admin/src/lib/api.ts`
- Create: `admin/src/hooks/useAuth.tsx`
- Modify: `admin/src/App.tsx`

- [ ] **Step 1: Add shadcn components**

```bash
cd /Users/danny/code/shop/admin
pnpm dlx shadcn@latest add button input badge table card dropdown-menu separator avatar
```

- [ ] **Step 2: Create api client** (same pattern as store, adjusted for admin)

Create `admin/src/lib/api.ts`:
```typescript
const BASE = '/api';

export interface ApiError {
  error: string;
  message: string;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) {
    if (res.status === 401) { window.location.href = '/login'; }
    const err = await res.json().catch(() => ({ error: 'UNKNOWN', message: '未知错误' }));
    throw err as ApiError;
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
```

- [ ] **Step 3: Create useAuth hook** (same pattern, but checks role=admin)

Create `admin/src/hooks/useAuth.tsx`:
```typescript
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '@/lib/api';

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<User>('/auth/me')
      .then((u) => {
        if (u.role !== 'admin') { setUser(null); return; }
        setUser(u);
      })
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const u = await api.post<User>('/auth/login', { email, password });
    if (u.role !== 'admin') throw new Error('无管理员权限');
    setUser(u);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
```

- [ ] **Step 4: Create AdminLayout**

Create `admin/src/components/layout/AdminLayout.tsx`:
```typescript
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { label: '仪表盘', href: '/' },
  { label: '商品管理', href: '/products' },
  { label: '分类管理', href: '/categories' },
  { label: '订单管理', href: '/orders' },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div className="flex items-center justify-center h-screen">加载中...</div>;
  if (!user) { navigate('/login'); return null; }

  return (
    <div className="flex h-screen">
      <aside className="w-56 border-r bg-gray-50 flex flex-col">
        <div className="p-4 font-bold text-lg">管理后台</div>
        <Separator />
        <nav className="flex flex-col p-2 gap-1 flex-1">
          {navItems.map((item) => (
            <Link key={item.href} to={item.href}>
              <Button variant="ghost" className="w-full justify-start">{item.label}</Button>
            </Link>
          ))}
        </nav>
        <Separator />
        <div className="p-4">
          <p className="text-sm text-gray-500">{user.name}</p>
          <Button variant="outline" size="sm" className="mt-2 w-full" onClick={() => { logout(); navigate('/login'); }}>
            退出登录
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
```

- [ ] **Step 5: Update admin App.tsx**

```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import AdminLayout from '@/components/layout/AdminLayout';

function DashboardPage() { return <div>仪表盘</div>; }
function ProductsPage() { return <div>商品管理</div>; }
function ProductNewPage() { return <div>新建商品</div>; }
function ProductEditPage() { return <div>编辑商品</div>; }
function CategoriesPage() { return <div>分类管理</div>; }
function AdminOrdersPage() { return <div>订单管理</div>; }
function AdminOrderDetailPage() { return <div>订单详情</div>; }
function AdminLoginPage() { return <div>管理员登录</div>; }

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AdminLoginPage />} />
          <Route element={<AdminLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/new" element={<ProductNewPage />} />
            <Route path="/products/:id/edit" element={<ProductEditPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/orders" element={<AdminOrdersPage />} />
            <Route path="/orders/:id" element={<AdminOrderDetailPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

- [ ] **Step 6: Verify and commit**

```bash
cd /Users/danny/code/shop/admin && pnpm dev
# Confirm layout renders

cd /Users/danny/code/shop
git add admin/src/
git commit -m "feat: add admin layout, auth hook, and routing"
```

---

## Task 19: Build admin login page

**Files:**
- Modify: `admin/src/pages/LoginPage.tsx` (replace placeholder with actual file)

- [ ] **Step 1: Create admin login page**

Create `admin/src/pages/LoginPage.tsx`:
```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (e: any) {
      setError(e.message || '登录失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-32">
      <Card>
        <CardHeader>
          <CardTitle>管理员登录</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && <div className="text-red-500 text-sm">{error}</div>}
            <Input type="email" placeholder="邮箱" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input type="password" placeholder="密码" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <Button type="submit" disabled={submitting}>
              {submitting ? '登录中...' : '登录'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

- [ ] **Step 2: Update admin App.tsx to use the real page**

- [ ] **Step 3: Commit**

```bash
cd /Users/danny/code/shop
git add admin/src/pages/LoginPage.tsx admin/src/App.tsx
git commit -m "feat: implement admin login page"
```

---

## Task 20: Build admin dashboard page

**Files:**
- Modify: `admin/src/pages/DashboardPage.tsx`
- Create: `admin/src/api/admin.ts`

- [ ] **Step 1: Create admin API**

Create `admin/src/api/admin.ts`:
```typescript
import { api } from '@/lib/api';

export async function fetchAdminOrders(params?: { status?: string }) {
  const sp = new URLSearchParams();
  if (params?.status) sp.set('status', params.status);
  return api.get<{ items: any[]; total: number }>(`/orders/admin/all?${sp.toString()}`);
}
```

- [ ] **Step 2: Rewrite DashboardPage**

Create `admin/src/pages/DashboardPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { fetchAdminOrders } from '@/api/admin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const [stats, setStats] = useState({ totalOrders: 0, recentOrders: [] as any[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminOrders()
      .then((res) => setStats({ totalOrders: res.total, recentOrders: res.items.slice(0, 5) }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">仪表盘</h1>
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader><CardTitle className="text-sm text-gray-500">总订单数</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{stats.totalOrders}</p></CardContent>
        </Card>
      </div>
      <h2 className="text-lg font-bold mb-4">最近订单</h2>
      {stats.recentOrders.length === 0 ? (
        <p className="text-gray-500">暂无订单</p>
      ) : (
        <div className="flex flex-col gap-2">
          {stats.recentOrders.map((order: any) => (
            <div key={order.id} className="border rounded p-4 flex justify-between">
              <span>订单 #{order.id}</span>
              <span>&yen;{(order.total_amount / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
cd /Users/danny/code/shop
git add admin/src/pages/DashboardPage.tsx admin/src/api/admin.ts
git commit -m "feat: implement admin dashboard"
```

---

## Task 21: Build admin products management pages

**Files:**
- Modify: `admin/src/pages/ProductsPage.tsx`
- Modify: `admin/src/pages/ProductNewPage.tsx`
- Modify: `admin/src/pages/ProductEditPage.tsx`
- Create: `admin/src/api/products.ts`
- Create: `admin/src/api/categories.ts`
- Create: `admin/src/components/features/ProductForm.tsx`

- [ ] **Step 1: Create admin products API**

Create `admin/src/api/products.ts`:
```typescript
import { api } from '@/lib/api';

export interface Product {
  id: number; name: string; slug: string;
  description: string | null; price: number; image_url: string | null;
  category_id: number; sku: string; stock: number;
  created_at: string; updated_at: string;
}

export async function fetchProducts() {
  return api.get<{ items: Product[]; total: number }>('/products');
}

export async function createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
  return api.post<Product>('/products', data);
}

export async function updateProduct(id: number, data: Partial<Product>) {
  return api.put<Product>(`/products/${id}`, data);
}

export async function deleteProduct(id: number) {
  return api.delete(`/products/${id}`);
}
```

- [ ] **Step 2: Create categories API for admin**

Create `admin/src/api/categories.ts`:
```typescript
import { api } from '@/lib/api';

export interface Category {
  id: number; name: string; slug: string; description: string | null;
}

export async function fetchCategories() {
  return api.get<Category[]>('/categories');
}
```

- [ ] **Step 3: Create ProductForm component**

Create `admin/src/components/features/ProductForm.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchCategories, type Category } from '@/api/categories';

interface ProductFormProps {
  initial?: {
    name: string; slug: string; description: string; price: number;
    image_url: string; category_id: number; sku: string; stock: number;
  };
  onSubmit: (data: any) => Promise<void>;
  submitLabel: string;
}

export default function ProductForm({ initial, onSubmit, submitLabel }: ProductFormProps) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    name: initial?.name || '',
    slug: initial?.slug || '',
    description: initial?.description || '',
    price: initial?.price || 0,
    image_url: initial?.image_url || '',
    category_id: initial?.category_id || 0,
    sku: initial?.sku || '',
    stock: initial?.stock || 0,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit(form);
      navigate('/products');
    } catch (e: any) {
      setError(e.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col gap-4">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">名称</label>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div>
          <label className="text-sm font-medium">Slug</label>
          <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">描述</label>
        <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium">价格（分）</label>
          <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
        </div>
        <div>
          <label className="text-sm font-medium">SKU</label>
          <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
        </div>
        <div>
          <label className="text-sm font-medium">库存</label>
          <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">分类</label>
        <select
          className="w-full border rounded-md px-3 py-2"
          value={form.category_id}
          onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
        >
          <option value={0}>请选择分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">图片 URL</label>
        <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
      </div>
      <div className="flex gap-4">
        <Button type="submit" disabled={submitting}>{submitting ? '提交中...' : submitLabel}</Button>
        <Button type="button" variant="outline" onClick={() => navigate('/products')}>取消</Button>
      </div>
    </form>
  );
}
```

- [ ] **Step 4: Rewrite ProductsPage**

Create `admin/src/pages/ProductsPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchProducts, deleteProduct, type Product } from '@/api/products';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function ProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetchProducts().then((r) => setProducts(r.items)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除？')) return;
    await deleteProduct(id);
    load();
  };

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">商品管理</h1>
        <Button onClick={() => navigate('/products/new')}><Plus className="h-4 w-4 mr-2" />新建商品</Button>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">ID</th>
            <th className="py-3">名称</th>
            <th className="py-3">SKU</th>
            <th className="py-3">价格</th>
            <th className="py-3">库存</th>
            <th className="py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id} className="border-b">
              <td className="py-3">{p.id}</td>
              <td className="py-3">{p.name}</td>
              <td className="py-3">{p.sku}</td>
              <td className="py-3">&yen;{(p.price / 100).toFixed(2)}</td>
              <td className="py-3">{p.stock}</td>
              <td className="py-3 flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => navigate(`/products/${p.id}/edit`)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 5: Rewrite ProductNewPage**

Create `admin/src/pages/ProductNewPage.tsx`:
```typescript
import ProductForm from '@/components/features/ProductForm';
import { createProduct } from '@/api/products';

export default function ProductNewPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">新建商品</h1>
      <ProductForm onSubmit={createProduct} submitLabel="创建" />
    </div>
  );
}
```

- [ ] **Step 6: Rewrite ProductEditPage**

Create `admin/src/pages/ProductEditPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { updateProduct, type Product } from '@/api/products';
import ProductForm from '@/components/features/ProductForm';

export default function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!id) return;
    // Get product by ID from list
    api.get<{ items: Product[]; total: number }>('/products').then((r) => {
      const p = r.items.find((p) => p.id === Number(id));
      setProduct(p || null);
    });
  }, [id]);

  if (!product) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">编辑商品</h1>
      <ProductForm
        initial={{ name: product.name, slug: product.slug, description: product.description || '', price: product.price, image_url: product.image_url || '', category_id: product.category_id, sku: product.sku, stock: product.stock }}
        onSubmit={(data) => updateProduct(Number(id), data)}
        submitLabel="保存"
      />
    </div>
  );
}
```

- [ ] **Step 7: Update admin App.tsx to use real page imports**

- [ ] **Step 8: Commit**

```bash
cd /Users/danny/code/shop
git add admin/src/pages/ProductsPage.tsx admin/src/pages/ProductNewPage.tsx admin/src/pages/ProductEditPage.tsx admin/src/components/features/ProductForm.tsx admin/src/api/products.ts admin/src/api/categories.ts admin/src/App.tsx
git commit -m "feat: implement admin product management pages"
```

---

## Task 22: Build admin categories page

**Files:**
- Create: `admin/src/pages/CategoriesPage.tsx`

- [ ] **Step 1: Create CategoriesPage**

Create `admin/src/pages/CategoriesPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { fetchCategories, type Category } from '@/api/categories';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pencil, Trash2, Plus } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  const load = () => {
    setLoading(true);
    fetchCategories().then(setCategories).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await api.put(`/categories/${editing.id}`, { name, slug });
    } else {
      await api.post('/categories', { name, slug });
    }
    setName(''); setSlug(''); setEditing(null);
    load();
  };

  const handleEdit = (cat: Category) => {
    setEditing(cat); setName(cat.name); setSlug(cat.slug);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除？')) return;
    await api.delete(`/categories/${id}`);
    load();
  };

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">分类管理</h1>

      <form onSubmit={handleSave} className="flex gap-4 mb-6 max-w-xl">
        <Input placeholder="名称" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input placeholder="Slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
        <Button type="submit">
          {editing ? <><Pencil className="h-4 w-4 mr-2" />更新</> : <><Plus className="h-4 w-4 mr-2" />添加</>}
        </Button>
        {editing && <Button variant="outline" onClick={() => { setEditing(null); setName(''); setSlug(''); }}>取消</Button>}
      </form>

      <table className="w-full max-w-xl">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">ID</th>
            <th className="py-3">名称</th>
            <th className="py-3">Slug</th>
            <th className="py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <tr key={cat.id} className="border-b">
              <td className="py-3">{cat.id}</td>
              <td className="py-3">{cat.name}</td>
              <td className="py-3">{cat.slug}</td>
              <td className="py-3 flex gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Update admin App.tsx to import the real page**

- [ ] **Step 3: Commit**

```bash
cd /Users/danny/code/shop
git add admin/src/pages/CategoriesPage.tsx admin/src/App.tsx
git commit -m "feat: implement admin categories page"
```

---

## Task 23: Build admin orders pages

**Files:**
- Modify: `admin/src/pages/OrdersPage.tsx`
- Modify: `admin/src/pages/OrderDetailPage.tsx`

- [ ] **Step 1: Rewrite OrdersPage**

Create `admin/src/pages/OrdersPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminOrders } from '@/api/admin';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  pending: '待处理', confirmed: '已确认', shipped: '已发货',
  delivered: '已完成', cancelled: '已取消',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchAdminOrders(filterStatus ? { status: filterStatus } : {})
      .then((r) => setOrders(r.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterStatus]);

  if (loading) return <div>加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">订单管理</h1>
      <div className="flex gap-2 mb-4">
        {['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
          <Badge
            key={s}
            variant={filterStatus === s ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setFilterStatus(s)}
          >
            {s ? statusLabels[s] : '全部'}
          </Badge>
        ))}
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">订单号</th>
            <th className="py-3">金额</th>
            <th className="py-3">状态</th>
            <th className="py-3">时间</th>
            <th className="py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b">
              <td className="py-3">#{order.id}</td>
              <td className="py-3">&yen;{(order.total_amount / 100).toFixed(2)}</td>
              <td className="py-3"><Badge variant="outline">{statusLabels[order.status]}</Badge></td>
              <td className="py-3">{new Date(order.created_at).toLocaleDateString()}</td>
              <td className="py-3">
                <Link to={`/orders/${order.id}`} className="text-blue-600 text-sm">查看详情</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Rewrite OrderDetailPage**

Create `admin/src/pages/OrderDetailPage.tsx`:
```typescript
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  pending: '待处理', confirmed: '已确认', shipped: '已发货',
  delivered: '已完成', cancelled: '已取消',
};

const nextStatus: Record<string, string> = {
  pending: 'confirmed',
  confirmed: 'shipped',
  shipped: 'delivered',
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get<{ items: any[]; total: number }>('/orders/admin/all').then((r) => {
      setOrder(r.items.find((o) => o.id === Number(id)) || null);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const handleStatus = async (status: string) => {
    if (!id) return;
    await api.put(`/orders/admin/${id}/status`, { status });
    setOrder((prev: any) => ({ ...prev, status }));
  };

  if (loading) return <div>加载中...</div>;
  if (!order) return <div>订单不存在</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">订单 #{order.id}</h1>
      <div className="flex gap-4 items-center mb-6">
        <Badge>{statusLabels[order.status]}</Badge>
        <span className="text-sm text-gray-500">{new Date(order.created_at).toLocaleString()}</span>
        <span className="text-xl font-bold text-red-600">&yen;{(order.total_amount / 100).toFixed(2)}</span>
      </div>
      <div className="flex gap-2 mb-6">
        {order.status === 'pending' && (
          <Button variant="outline" onClick={() => handleStatus('confirmed')}>确认订单</Button>
        )}
        {order.status === 'confirmed' && (
          <Button variant="outline" onClick={() => handleStatus('shipped')}>标记发货</Button>
        )}
        {order.status === 'shipped' && (
          <Button variant="outline" onClick={() => handleStatus('delivered')}>标记完成</Button>
        )}
        {['pending', 'confirmed'].includes(order.status) && (
          <Button variant="outline" className="text-red-500" onClick={() => handleStatus('cancelled')}>取消订单</Button>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Update admin App.tsx to import real pages**

- [ ] **Step 4: Commit**

```bash
cd /Users/danny/code/shop
git add admin/src/pages/OrdersPage.tsx admin/src/pages/OrderDetailPage.tsx admin/src/App.tsx
git commit -m "feat: implement admin orders pages"
```

---

## Task 24: Seed admin user and verify store end-to-end

**Files:**
- Create: `api/src/db/seed.ts`

- [ ] **Step 1: Create seed script**

Create `api/src/db/seed.ts`:
```typescript
import { hash } from 'bcryptjs';

export async function seed(db: D1Database) {
  const password_hash = await hash('admin123', 10);
  const now = new Date().toISOString();

  // Create admin user
  await db.prepare(
    'INSERT OR IGNORE INTO users (email, password_hash, role, name, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind('admin@example.com', password_hash, 'admin', '管理员', now).run();

  // Create sample category
  await db.prepare(
    'INSERT OR IGNORE INTO categories (name, slug, description, created_at) VALUES (?, ?, ?, ?)'
  ).bind('标准件', 'standard-parts', '螺栓、螺母、垫圈等标准紧固件', now).run();

  console.log('Seed complete: admin@example.com / admin123');
}
```

- [ ] **Step 2: Run seed locally**

```bash
cd /Users/danny/code/shop/api
npx wrangler d1 execute parts-mall-db --local --command="
  INSERT OR IGNORE INTO users (email, password_hash, role, name, created_at)
  VALUES ('admin@example.com', '\$2a\$10\$dummy', 'admin', '管理员', datetime('now'));
"
```

- [ ] **Step 3: Manual E2E verification**

```bash
# Start API in one terminal:
cd api && npx wrangler dev src/index.ts

# Start store in another:
cd store && pnpm dev

# Start admin in a third:
cd admin && pnpm dev
```

Verify the full flow:
1. Open store (localhost:5173) → see product list
2. Register a user account → redirected to home
3. Click a product → detail page → add to cart
4. Go to cart → place order
5. View orders → see new order in "pending"
6. Open admin (localhost:5174) → login as admin@example.com / admin123
7. Navigate orders → find the order → confirm → ship → deliver
8. Switch back to store → order status updated to "delivered"

- [ ] **Step 4: Commit**

```bash
cd /Users/danny/code/shop
git add api/src/db/seed.ts
git commit -m "feat: add seed script and complete E2E verification"
```

---

## End of Plan

All 24 tasks cover the complete implementation from scaffolding through E2E verification:
- Tasks 1-4: Project scaffolding (workspace, api, store, admin)
- Tasks 5-11: API layer (DB schema, auth, categories, products, cart, orders, error handler)
- Tasks 12-17: Store frontend (layout, product listing/detail, cart, auth, orders)
- Tasks 18-23: Admin frontend (layout, login, dashboard, products, categories, orders)
- Task 24: Seed data and E2E verification
