# Backend

Backend 是 Node.js 24、Express 5 和 `ws` 组成的单进程服务，提供 Cardgame HTTP/WebSocket、Track 只读查询和热量笔记自动备份写入。2026-10-27 发布并只读验收 Track 新增聚合路径时，生产运行 Node.js v24.22.1，三个 Track 模块与公开 revision `05e178b` 的源码逐字节一致。

## 运行时

| 项目 | 当前值 |
| --- | --- |
| 启动入口 | `backend/server.js` |
| 默认端口 | `3001`，可由 `PORT` 覆盖 |
| Track 目录 | `TRACK_LOG_DIR`，默认 `/var/log/nginx/track` |
| CORS | Express 全局启用 |
| 启动命令 | `npm --prefix backend start` |
| 开发命令 | `npm --prefix backend run dev` |

## HTTP 与 WebSocket

| 路径 | 职责 |
| --- | --- |
| `GET /health` | Backend 进程健康响应 |
| `GET /api/cardgame/health` | Cardgame 健康响应 |
| `GET /api/cardgame/rooms` | 当前内存房间摘要 |
| `/api/cardgame/ws` | Cardgame WebSocket upgrade |
| `GET /api/track/trend` | 单事件逐日 PV/UV 查询，ShotMarker 可筛选来源及版本 |
| `GET /api/track/shotmarker` | 同步、生成、保存的步骤结果与诊断聚合 |
| `POST /api/calorienote/v1/backups` | 开发期匿名新增一份完整 JSON v3，不提供读取或管理接口 |

Cardgame 房间、玩家、牌组和回合状态只保存在当前进程内存中，进程重启后丢失。服务没有数据库、账号登录或请求鉴权；Cardgame 规则与消息流程见[组件说明](../../frontend/project/cardgame/README.md)。

Track 路由使用区分大小写和尾斜杠的严格路径，先验证全部查询参数，再申请两个 Track 路由共享的单查询并发槽。协议、存储、限制和错误契约以 [Track 当前文档](./track.md)为唯一来源。

## 热量笔记自动备份

**有效决定：** 仅供开发期自用。只有主站备份接口允许匿名新增，不提供读取、列举或删除，不覆盖、不自动清理、不重试。沿用现有容器，不新建服务、容器或数据库，不在主站磁盘保留副本。独立私有 OSS Bucket 阻止公共访问、从未启用版本控制，不接 CDN。2026-12-27 确认部署时可显式复用现有 OSS 凭据，不要求另建身份。复用的是凭据，不是 Bucket；备份模块仍只向目标 `backups/` 前缀发起 `PutObject`，不自动回退到通用配置。本人用有权限的账号从控制台取回原件，不能凭文件名判断来源。

**实现事实：** [入口](../../backend/server.js)注册[独立路由](../../backend/projects/calorienote.js)。精确匹配上表 POST 路径，不接受查询、尾斜杠、旧路径或压缩。按实际字节接收最多 5 MiB 的 UTF-8 JSON，检查 v3 顶层结构，不代替 App 的恢复校验。以快照 UTC 毫秒和随机 UUID 命名，使用 `ali-oss` 经公网 HTTPS 和 V4 签名发送一次带防覆盖头的原始字节。只有收到成功回执才返回 `204`。

- 客户端只读取 `CALORIENOTE_OSS_` 前缀的 `BUCKET`、`REGION`、`ENDPOINT`、`ACCESS_KEY_ID`、`ACCESS_KEY_SECRET`。Region 使用 `oss-` 前缀，允许多段地域名，不接受 `internal` 内网标记；Endpoint 必须是匹配的 `https://<region>.aliyuncs.com`。缺配置或初始化失败时合法上传返回 `503`，不影响其他服务启动。不要开启可能暴露请求细节的 SDK 或传输层调试日志。
- 读取和写入各限时 30 秒。格式错误 `400`，请求体过大 `413`，不支持的媒体类型或编码 `415`，读取超时 `408`；收齐前中断不写入。写入失败 `502`、等待超时 `504`，失去回执不能证明对象不存在。详见[接口规格](../changes/2026-12-26-calorienote-backup-spec.md)。
- 本机用 `node backend/tools/calorienote-local.mjs` 在回环临时端口运行同一路由；仅此[测试工具](../../backend/tools/calorienote-local.mjs)将虚构原件保存在隔离临时目录，不读取云配置，不随容器发布。

**部署与验收：** 2026-12-27 部署 `e137566` 并开放主站入口。受控 HTTPS 请求上传 5 MiB 虚构账本返回 `204`，从私有 OSS 取回的字节与请求相同；声明多一字节返回 `413`，超频返回 `429`、不排队。OSS 匿名直读和直写均被拒绝。用户已从控制台取回备份，下载文件通过 App 解码校验；尚未用该文件验证隔离恢复，见[实施与验收记录](../changes/2026-12-26-calorienote-backup-plan.md#生产部署进度)。

## 测试与质量边界

```bash
npm --prefix backend test
```

Backend 测试覆盖发布参数、Track 文件读取与资源限制、路由校验、并发和错误映射，以及[热量笔记备份原件、限制与单次写入](../../backend/tools/calorienote.test.mjs)。Backend 当前没有独立 lint、类型检查或构建脚本；根 `npm run check` 对 Backend 执行测试，对 lint、TypeScript 和生产构建只覆盖前端。

## 发布

`npm --prefix backend run publish`：

1. 通过 SSH 创建目标目录；
2. 使用 rsync `--delete`，仅同步 `.dockerignore`、`Dockerfile`、`server.js`、两个 package 文件和 `projects/`；
3. 在部署根目录执行 `docker compose up -d --build backend`。

默认目标遵循公开部署契约，可用 `--user`、`--host`、`--dest` 和 `--compose-root` 覆盖。脚本不运行测试，不修改 Compose、Nginx、证书或 Track 数据。

## 证据

- `backend/server.js`
- `backend/projects/cardgame.js`
- `backend/projects/{track,track-query}.js`
- `backend/tools/*.test.mjs`
- `backend/tools/{publish,publish-lib}.mjs`
