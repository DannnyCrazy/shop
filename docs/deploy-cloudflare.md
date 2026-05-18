# Cloudflare 发布文档 — 零部件商城

## 前置条件

1. Cloudflare 账号，开通 Workers Paid 计划（D1 需要）
2. 安装 [wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)：`npm i -g wrangler`
3. 登录 wrangler：`wrangler login`

---

## 一、创建远程 D1 数据库

```bash
cd api

# 1. 创建 D1 数据库
npx wrangler d1 create parts-mall-db

# 输出类似：
# ✅ Created database 'parts-mall-db' with id <database-uuid>

# 2. 将返回的 database_id 写入 wrangler.toml
# 编辑 api/wrangler.toml，把 database_id 从 "local-dev" 改成实际的 UUID
```

**wrangler.toml：**

```toml
name = "parts-mall-api"
compatibility_date = "2025-01-01"

[[d1_databases]]
binding = "DB"
database_name = "parts-mall-db"
database_id = "<替换为实际 UUID>"
```

## 二、应用数据库迁移（远程）

```bash
cd api

# 迁移到远程 D1
npx wrangler d1 execute parts-mall-db --remote --file=drizzle/0000_loose_toad.sql

# 创建管理员用户
npx wrangler d1 execute parts-mall-db --remote --command "
INSERT INTO users (email, password_hash, role, name, created_at)
VALUES ('admin@qq.com', '\$2a\$10\$8kIxhDvrH9HkwwAcjshMWOAGKvN4I2.FIpuL28vERRjCeXGdMHbq.', 'admin', '管理员', datetime('now'))
"
```

> 生产环境请用 `bcryptjs` 重新生成密码哈希，不要用 dev 密钥。

## 三、部署 API（Cloudflare Workers）

```bash
cd api

# 修改 JWT 密钥为生产密钥（重要！）
# 编辑 api/src/routes/auth.ts 和 api/src/middleware/auth.ts
# 将 JWT_SECRET 改为环境变量或生产随机值

# 部署
npx wrangler deploy

# 输出：
# ✅ Deployed parts-mall-api
# https://parts-mall-api.<your-subdomain>.workers.dev
```

记下 Workers URL，例如 `https://parts-mall-api.example.workers.dev`。
https://parts-mall-api.dc522072483.workers.dev

## 四、部署商城前端（Cloudflare Pages）

```bash
cd store

# 1. 修改 API 地址为生产地址
# 编辑 store/src/lib/api.ts，将 BASE 从 '/api' 改为完整 URL：
# const BASE = 'https://parts-mall-api.example.workers.dev/api'

# 2. 构建
pnpm build

# 3. 部署到 Cloudflare Pages
npx wrangler pages deploy dist --project-name=parts-mall-store

# 或用 git 集成：
# - Push 到 GitHub
# - 在 Cloudflare Dashboard → Pages → Create Project
# - 连接仓库，Framework: Vite, Build: pnpm build, Output: dist
```

## 五、部署管理后台（Cloudflare Pages）

```bash
cd admin

# 1. 同样修改 admin/src/lib/api.ts 的 BASE
# const BASE = 'https://parts-mall-api.example.workers.dev/api'

# 2. 构建
pnpm build

# 3. 部署
npx wrangler pages deploy dist --project-name=parts-mall-admin
```

## 六、Pages 环境变量（可选，推荐做法）

更优雅的方式是用环境变量，不改代码：

```bash
# store 和 admin 都设置
npx wrangler pages project create parts-mall-store
echo "VITE_API_BASE=https://parts-mall-api.example.workers.dev" | npx wrangler pages secret put VITE_API_BASE --project-name parts-mall-store
```

然后 `api.ts` 改为 `const BASE = import.meta.env.VITE_API_BASE || '/api'`。

## 七、配置自定义域名（可选）

1. Cloudflare Dashboard → 对应 Pages 项目 → Custom domains
2. 添加域名如 `shop.yourdomain.com`、`admin.yourdomain.com`
3. Workers 也支持自定义域名路由

## 八、生产环境检查清单

- [ ] `JWT_SECRET` 改为强随机字符串，通过环境变量传入
- [ ] D1 `database_id` 替换为远程 UUID
- [ ] `admin@example.com` 改为真实管理员邮箱
- [ ] 管理员密码改为强密码
- [ ] `api.ts` 中的 BASE 指向生产 API 地址
- [ ] Cloudflare Pages 绑定自定义域名
- [ ] （可选）启用 Cloudflare Access 保护管理后台

## 九、CI/CD 简化命令

```bash
# 一键部署全部
cd api  && npx wrangler deploy
cd ../store && pnpm build && npx wrangler pages deploy dist --project-name=parts-mall-store
cd ../admin && pnpm build && npx wrangler pages deploy dist --project-name=parts-mall-admin
```

## 十、项目结构总览

```
shop/
├── api/        → Cloudflare Workers + D1（后端 API）
├── store/      → Cloudflare Pages（商城前端）
├── admin/      → Cloudflare Pages（管理后台）
├── docs/
│   ├── superpowers/specs/2026-05-17-parts-mall-design.md   # 设计文档
│   ├── superpowers/plans/2026-05-17-parts-mall.md          # 实现计划
│   └── deploy-cloudflare.md                                # 本文档
└── package.json → pnpm workspace 根
```
