# 工业零部件商城 — 设计文档

**日期:** 2026-05-17
**类型:** B2B 工业零部件在线商城
**核心:** 商品浏览/搜索/分类 + 购物车 + 下单 + 订单管理 + 管理后台

---

## 1. 技术栈

| 层 | 技术 |
|---|---|
| 前端框架 | React 18 + TypeScript + Vite |
| UI 组件 | shadcn/ui + Tailwind CSS |
| 路由 | React Router v7 |
| 后端框架 | Hono 4.x (Cloudflare Workers) |
| 数据库 | Cloudflare D1 (SQLite) |
| ORM | Drizzle ORM |
| 认证 | JWT (HttpOnly cookie) |
| 包管理 | pnpm workspace |

---

## 2. 项目结构

```
shop/
├── store/                  # 商城前端
│   ├── src/
│   │   ├── components/ui/      # shadcn 组件
│   │   ├── components/layout/  # StoreLayout
│   │   ├── pages/              # 商品列表、详情、购物车、订单
│   │   ├── hooks/
│   │   ├── lib/                # utils, api client
│   │   └── api/                # 后端 API 调用函数
│   ├── package.json
│   └── vite.config.ts
├── admin/                  # 管理后台
│   ├── src/
│   │   ├── components/ui/      # shadcn 组件
│   │   ├── components/layout/  # AdminLayout
│   │   ├── pages/              # 商品管理、分类管理、订单管理
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── api/
│   ├── package.json
│   └── vite.config.ts
├── api/                    # Hono Workers 后端
│   ├── src/
│   │   ├── routes/             # auth, products, categories, cart, orders
│   │   ├── middleware/         # JWT auth middleware
│   │   ├── db/                 # Drizzle schema & migrations
│   │   └── index.ts
│   ├── package.json
│   └── wrangler.toml
└── package.json             # pnpm workspace root
```

---

## 3. 数据模型

### users
| 列 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 自增 |
| email | TEXT UNIQUE NOT NULL | |
| password_hash | TEXT NOT NULL | bcrypt |
| role | TEXT NOT NULL | `customer` / `admin` |
| name | TEXT NOT NULL | |
| created_at | TEXT NOT NULL | ISO datetime |

### categories
| 列 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 自增 |
| name | TEXT NOT NULL | |
| slug | TEXT UNIQUE NOT NULL | URL 友好标识 |
| description | TEXT | |
| created_at | TEXT NOT NULL | |

### products
| 列 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 自增 |
| name | TEXT NOT NULL | |
| slug | TEXT UNIQUE NOT NULL | |
| description | TEXT | |
| price | INTEGER NOT NULL | 单位：分 |
| image_url | TEXT | 商品图片 URL |
| category_id | INTEGER FK | → categories.id |
| sku | TEXT NOT NULL | 商品编码 |
| stock | INTEGER NOT NULL DEFAULT 0 | 库存 |
| created_at | TEXT NOT NULL | |
| updated_at | TEXT NOT NULL | |

### cart_items
| 列 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 自增 |
| user_id | INTEGER FK NOT NULL | → users.id |
| product_id | INTEGER FK NOT NULL | → products.id |
| quantity | INTEGER NOT NULL DEFAULT 1 | |

### orders
| 列 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 自增 |
| user_id | INTEGER FK NOT NULL | → users.id |
| status | TEXT NOT NULL | `pending` / `confirmed` / `shipped` / `delivered` / `cancelled` |
| total_amount | INTEGER NOT NULL | 单位：分 |
| created_at | TEXT NOT NULL | |
| updated_at | TEXT NOT NULL | |

### order_items
| 列 | 类型 | 说明 |
|---|---|---|
| id | INTEGER PK | 自增 |
| order_id | INTEGER FK NOT NULL | → orders.id |
| product_id | INTEGER FK NOT NULL | → products.id |
| quantity | INTEGER NOT NULL | |
| unit_price | INTEGER NOT NULL | 下单时的单价（分） |

---

## 4. API 路由

### 认证

```
POST /api/auth/register     body: {email, password, name}         → user + set-cookie
POST /api/auth/login        body: {email, password}               → user + set-cookie
POST /api/auth/logout       clear-cookie
GET  /api/auth/me           → current user
```

### 分类（公开）

```
GET    /api/categories                                  → [categories]
POST   /api/categories           body: {name, slug}     → category        (admin)
PUT    /api/categories/:id       body: {name, slug}     → category        (admin)
DELETE /api/categories/:id                              → 204             (admin)
```

### 商品

```
GET    /api/products             ?category_id=&q=&page=  → {items, total}  (公开)
GET    /api/products/:slug                                → product         (公开)
POST   /api/products             body: {...}             → product         (admin)
PUT    /api/products/:id         body: {...}             → product         (admin)
DELETE /api/products/:id                                 → 204             (admin)
```

### 购物车（需登录）

```
GET    /api/cart                                        → [cart_items with product info]
POST   /api/cart/items            body: {product_id, quantity}
PUT    /api/cart/items/:id        body: {quantity}
DELETE /api/cart/items/:id                               → 204
```

### 订单

```
POST   /api/orders                                       → order  (从购物车创建)
GET    /api/orders                                       → [orders]  (当前用户)
GET    /api/orders/:id                                   → order (with items)
GET    /api/admin/orders           ?status=&page=        → {items, total}  (admin)
PUT    /api/admin/orders/:id/status  body: {status}      → order  (admin)
```

### 认证方式

JWT 存储在 HttpOnly cookie，前端无感。`auth` 中间件校验 cookie 后注入 `user` 到 context。`admin` 中间件额外检查 `role='admin'`。

### 错误响应格式

```json
{ "error": "ERROR_CODE", "message": "人类可读消息" }
```

状态码：400 参数校验 / 401 未登录 / 403 无权限 / 404 不存在 / 409 冲突 / 500 服务端错误。

---

## 5. 前端路由

### 商城 (store)

| 路由 | 页面 |
|---|---|
| `/` | 商品列表（卡片网格 + 分类侧栏 + 搜索） |
| `/products/:slug` | 商品详情（大图、描述、价格、加购） |
| `/cart` | 购物车（列表、改数量、去结算） |
| `/orders` | 我的订单列表 |
| `/orders/:id` | 订单详情 |
| `/login` | 登录 |
| `/register` | 注册 |

Layout: 顶部导航（Logo + 搜索 + 购物车图标 + 用户菜单）+ 内容区 + 页脚。

### 管理后台 (admin)

| 路由 | 页面 |
|---|---|
| `/` | 仪表盘（商品数、订单数、最近订单） |
| `/products` | 商品管理表格 |
| `/products/new` | 新建商品表单 |
| `/products/:id/edit` | 编辑商品表单 |
| `/categories` | 分类管理 |
| `/orders` | 订单管理（状态筛选） |
| `/orders/:id` | 订单详情（含状态流转操作） |
| `/login` | 管理员登录 |

Layout: 侧边栏导航 + 顶栏（用户信息、退出）。

---

## 6. 前端状态处理

每个需要异步数据的页面处理四种状态：
- **Loading** — 骨架屏/Spinner
- **Error** — 错误消息 + 重试按钮
- **Empty** — 空数据提示（如"购物车是空的"）
- **Data** — 正常渲染

API 调用统一通过 `lib/api.ts` 封装，自动处理 401（跳转登录页）。

---

## 7. 测试策略

- **API 测试**: vitest + D1 本地模拟，每个路由至少一个集成测试
- **前端测试**: vitest + @testing-library/react，关键页面渲染测试
- **核心流程**: 注册 → 浏览 → 加购 → 下单 → 管理后台改状态 → 用户查看订单
