# 岭南非遗数字展 · 后端（Express + MySQL）

按 `docs/02-数据库设计.md` 与 `docs/03-接口清单.md` 实现，Node 22 验证通过。

## 技术栈

Express 4 · MySQL 8（`mysql2` 预编译）· JWT（`jsonwebtoken`）· bcrypt · express-rate-limit · multer 2

## 目录

```
server/
├─ src/
│  ├─ app.js              # 入口：中间件、路由挂载、静态上传目录
│  ├─ config/env.js       # 环境变量
│  ├─ db/pool.js          # 连接池 + query/one 封装
│  ├─ middleware/         # auth / error / rateLimit / upload
│  ├─ routes/             # auth / exhibits / meta / comments / favorites / admin
│  └─ utils/response.js   # 统一响应、业务错误码、分页、转义
├─ sql/schema.sql         # 建库建表（可重复执行）
├─ tools/export-data.mjs  # 把展示端 ESM 数据打包成 Node 可读 bundle
├─ tools/seed.mjs         # 建库 + 导入 46 件展品 / 21 市 / 账号
├─ test/api-selftest.mjs  # 48 条接口自测
├─ uploads/               # 运行后生成
└─ .env                   # 本机配置（DB 3307、JWT_SECRET）
```

## 启动

```bash
# 以下命令在项目根目录执行
npm --prefix server install

# 1) 准备 MySQL（本机演示实例 3307，root 空密码）
#    如果用自己的 MySQL，改 .env 的 DB_PORT / DB_PASSWORD 即可
# 2) 生成数据 bundle：必须在项目根目录执行（脚本要读展示端的 src/data）
npm run data:export
# 3) 建库导入并启动
npm --prefix server run seed
npm --prefix server run dev        # 或 npm --prefix server run start，http://127.0.0.1:3000/api
```

> `seed` 读取第 2 步生成的 `server/.tmp/data.bundle.mjs`，重新 seed 前先执行一次 `npm run data:export`。

健康检查：`GET http://127.0.0.1:3000/api/health` → `{ "code": 0, "data": { "status": "ok", "db": "up" } }`

## 演示账号

| 账号 | 密码 | 角色 | 用途 |
| --- | --- | --- | --- |
| `admin` | `feiyi2026` | admin | 全部权限 |
| `demo` | `feiyi2026` | editor | 管理端日常操作 |
| `viewer` | `feiyi2026` | user | PC / 移动端评论与收藏 |

## 接口分组

| 前缀 | 说明 |
| --- | --- |
| `/api/auth` | 注册 / 登录 / 当前用户 / 退出 |
| `/api/exhibits` | 列表（门类、文化区、级别、城市、关键词、分页）/ 详情 / 增删改 / 多图上传 |
| `/api/images/:id` | 删除补充图 |
| `/api/categories` `/api/zones` `/api/cities` | 门类、文化区、21 市与各市展品 |
| `/api/exhibits/:slug/comments` | 评论读取与发表（先审后发） |
| `/api/admin/comments` | 评论审核 |
| `/api/admin/users` | 用户列表、角色调整、停用 / 启用（admin） |
| `/api/favorites` | 收藏（幂等） |
| `/api/admin/stats` | 看板统计 |

完整字段与响应示例见 `docs/03-接口清单.md`。

## 六项安全措施

1. 全部 SQL 走 `execute()` 占位符，不拼接用户输入。
2. 用户响应统一 `publicUser()` 白名单字段，`password_hash` 不出网。
3. 错误统一业务码，500 只回「服务器开小差了」，堆栈只进服务端日志（带 `requestId`）。
4. `pageSize` 强制 1—50，超出截断并回显。
5. `auth` + `requireRole('editor','admin')` 双层校验，用户状态每次回查。
6. 全局 120 次 / 分钟 / IP，登录 5 次、注册 10 次、评论 10 次。

## 自测

```bash
npm --prefix server test    # 48 条，需后端已启动在 3000
```

自测会写入 2 个测试用户、下架展品与评论；演示前执行 `npm run data:export` 后 `npm --prefix server run seed` 重置。

## 常见问题

- **连不上 3307**：确认便携实例已启动（`mysqld --defaults-file=...\mysql3307\my.ini`），或改用你自己的 MySQL 并改 `.env`。
- **`ER_ACCESS_DENIED_ERROR`**：`.env` 里的 `DB_USER` / `DB_PASSWORD` 与本机实例不一致。
- **时间差 8 小时**：连接池已设 `timezone: '+08:00'`，MySQL 侧建议同样设置 `default-time-zone`。
