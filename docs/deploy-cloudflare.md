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

# 2. 基于模板生成 wrangler.toml
copy wrangler.toml.example wrangler.toml

# 3. 将返回的 database_id 写入 wrangler.toml
# 编辑 api/wrangler.toml，把 database_id 替换成实际的 UUID
```

**api/wrangler.toml.example：**

```toml
name = "parts-mall-api"
main = "src/index.ts"
compatibility_date = "2025-01-01"

[vars]
CORS_ORIGINS = "https://parts-mall-store.pages.dev,https://parts-mall-admin.pages.dev"

[[d1_databases]]
binding = "DB"
database_name = "parts-mall-db"
database_id = "replace-with-your-d1-database-id"

# JWT_SECRET 通过 wrangler secret put 单独写入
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

# 首次部署先从模板生成实际配置
copy wrangler.toml.example wrangler.toml

# 设置 Worker 生产环境变量（重要！）
npx wrangler secret put JWT_SECRET
# 如果不想把域名写在 wrangler.toml，也可以用 vars 覆盖 CORS_ORIGINS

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

# 1. 在构建前注入 API 地址（Vite 变量是构建时读取）
# Windows PowerShell:
$env:VITE_API_BASE='https://parts-mall-api.example.workers.dev/api'

# 或写入 store/.env.production：
# VITE_API_BASE=https://parts-mall-api.example.workers.dev/api

# 2. 构建
pnpm build

# 3. 部署到 Cloudflare Pages
npx wrangler pages deploy dist --project-name=parts-mall-store

https://parts-mall-store.pages.dev/

# 或用 git 集成：
# - Push 到 GitHub
# - 在 Cloudflare Dashboard → Pages → Create Project
# - 连接仓库，Framework: Vite, Build: pnpm build, Output: dist
```

## 五、部署管理后台（Cloudflare Pages）

```bash
cd admin

# 1. 同样在构建前注入 API 地址
# Windows PowerShell:
$env:VITE_API_BASE='https://parts-mall-api.example.workers.dev/api'

# 或写入 admin/.env.production：
# VITE_API_BASE=https://parts-mall-api.example.workers.dev/api

# 2. 构建
pnpm build

# 3. 部署
npx wrangler pages deploy dist --project-name=parts-mall-admin
```

## 六、Pages 环境变量（可选，推荐做法）

前端代码已经支持 `VITE_API_BASE`。但如果你是本地 `pnpm build` 后再执行 `wrangler pages deploy dist`，这个变量必须在本地构建前就存在；只在 Pages 项目里配置 secret，不会改已经生成的 `dist`。

```bash
# 本地 PowerShell 构建示例
cd store
$env:VITE_API_BASE='https://parts-mall-api.example.workers.dev/api'
pnpm build

cd ../admin
$env:VITE_API_BASE='https://parts-mall-api.example.workers.dev/api'
pnpm build
```

如果你走 Cloudflare Pages 的 Git 集成构建，再把 `VITE_API_BASE` 配到 Pages 项目的构建环境变量里即可。

## 七、配置自定义域名（可选）

1. Cloudflare Dashboard → 对应 Pages 项目 → Custom domains
2. 添加域名如 `shop.yourdomain.com`、`admin.yourdomain.com`
3. Workers 也支持自定义域名路由

## 八、生产环境检查清单

- [ ] 已从 `api/wrangler.toml.example` 复制生成 `api/wrangler.toml`
- [ ] `JWT_SECRET` 改为强随机字符串，通过环境变量传入
- [ ] `CORS_ORIGINS` 包含商城与后台的线上域名
- [ ] D1 `database_id` 替换为远程 UUID
- [ ] `admin@example.com` 改为真实管理员邮箱
- [ ] 管理员密码改为强密码
- [ ] 前端构建时注入 `VITE_API_BASE`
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
