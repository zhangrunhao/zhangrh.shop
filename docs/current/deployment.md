# 部署与生产边界

本文同时记录公开部署契约和仓库发布实现。热量笔记、ShotMarker、WebTrace、CardGame 与 Hub 于 2026-12-30 发布，Analytics 于 2026-12-18 发布；Backend 于 2026-12-27 发布，Track 接收格式的上次发布记录为 2026-10-27。实际服务器、网络、证书和生产配置由私有台账维护。

## 公开拓扑（有效决定）

| 路径 | 组件 |
| --- | --- |
| `/hub/` | Hub HTML |
| `/cardgame/` | Cardgame HTML |
| `/shotmarker/` | ShotMarker HTML |
| `/analytics/` | Analytics HTML |
| `/webtrace/` | WebTrace HTML；同一 SPA 提供 `/support` 与 `/privacy` 子路由 |
| `/calorienote/` | 热量笔记独立产品介绍页 |
| `/track` | Nginx 接收 Track 并返回 `204` |
| `/api/track/trend` | Backend Track 趋势查询 |
| `/api/track/shotmarker` | Backend ShotMarker 步骤查询 |
| `/api/cardgame/*` | Backend Cardgame HTTP/WebSocket |
| `POST /api/calorienote/v1/backups` | [热量笔记备份](./backend.md#热量笔记自动备份)匿名新增，代理限制与存储权限不由 Backend 发布脚本设置 |

JS、CSS、图片等 `static` 构建产物的公开地址为 `https://static.zhangrh.shop/zhangrh-shop/<project>/static/`。

## 目录契约（有效决定）

| 目录 | 用途 |
| --- | --- |
| `/opt/zhangrh-shop/site/<project>/` | 前端 HTML |
| `/opt/zhangrh-shop/backend/` | Backend 运行文件 |
| `/opt/zhangrh-shop/` | Compose 项目根目录 |

Track 的容器内读取路径见 [Backend](./backend.md)，文件模型和查询契约见 [Track 当前文档](./track.md)。Track 宿主机持久目录、具体宿主机权限、Compose、Nginx 和证书配置不在公开仓库维护。

## 当前发布实现

仓库脚本支持分别发布六个前端和一个 Backend：

- 根 `npm run publish` 通过 [Automation](./automation.md) 选择目标。
- 前端发布先拉取 Git、构建目标项目、上传 OSS 静态资源、改写 HTML 资源地址，再通过 SSH/rsync 发布 HTML。
- Backend 发布只同步受控运行文件，并从部署根目录重建 `backend` 服务；详细边界见 [Backend](./backend.md)。
- 前端发布需要本地 SSH、rsync、`OSS_ACCESS_KEY_ID` 和 `OSS_ACCESS_KEY_SECRET`。
- Backend 重建可能中断请求，并清空 Cardgame 内存状态。
- 发布脚本不执行整栈停服，不修改生产 Compose、Nginx、证书、Track 数据或日志策略，不删除生产数据。

## 变更与验证边界（有效决定）

- 不含敏感信息的发布过程、公开页面和接口验证、产品验收结果由本仓库记录；具体服务器、网络、证书、生产配置和备份细节由私有台账记录。线上验证本身不是私有分类依据。
- 公开入口、Cardgame health 和 Track 查询可以使用 GET/HEAD 做只读验证。
- Track 写入验证会产生真实事件，只有在对应 Change 明确授权时执行。
- 生产配置或存储迁移必须在私有仓库建立 Change，完成预检、授权、实施和验证。

## ShotMarker 扩展的发布边界

用户于 2026-10-27 明确授权提交、合并 main 及发布。网站已按 Backend、Nginx 扩展接收格式、Analytics/ShotMarker 页面顺序完成发布；App 的上传、审核和端到端状态由 ShotMarker 仓库维护。旧四字段保留，不回填、不清空。Nginx 示例及合并位置见[接收说明](../../backend/examples/track-nginx.md)；它不替代具体生产配置。真实渠道的新 App 上报尚未验收，历史记录仍归未知。

## 外部状态（带日期事实）

- 2026-12-30，从本地 `main` 提交 `89f9f95` 发布热量笔记、ShotMarker、WebTrace、CardGame 和 Hub。四张作品卡及对应页面的文案已更新，11 个页面入口和 29 个静态资源均返回 HTTP 200，与发布产物逐字节一致。见[发布记录](../archive/2026-12/2026-12-30-product-copy-release.md)。

- 2026-12-27，部署 Backend 本地提交 `e137566`，运行中的四份变动文件核对一致。公网 Cardgame 健康与房间查询、两条 Track 查询、热量笔记官网均返回 `200`，WebSocket 连接与关闭正常。备份入口先临时关闭，获准后在受控范围验证真实 OSS 写入、大小边界、限流和匿名直连拒绝，再对公网开放。开放后无测试标记的无效 JSON 结构返回 `400`，GET/HEAD 为 `404`，OPTIONS 为 `204`。未发布前端或 App。见[备份部署进度](../changes/2026-12-26-calorienote-backup-plan.md#生产部署进度)。

- 2026-12-22，依次从 `d557d8f` 发布[热量笔记官网](https://zhangrh.shop/calorienote/)和 Hub。官网、[首页精选](https://zhangrh.shop/hub/)与[全部作品](https://zhangrh.shop/hub/products)三个入口及八个静态资源均返回 HTTP 200，内容与发布产物逐字节一致。同日 17:43 从 `5cf29b4` 仅追加发布 Hub，桌面和手机视口均确认热量笔记在两处排第一。本次只发布网站，不涉及 App Store 提交。见[发布记录](../archive/2026-12/2026-12-22-calorienote-intro-release.md)。

- 2026-12-22，WebTrace 前端 `472985a` 的三页和五个静态资源已上线并与生产构建逐字节一致。官网注明「今日打开」需要 1.3.0，不代表该扩展版本已在商店公开。见[发布记录](../archive/2026-12/2026-12-22-webtrace-1-3-release.md)。

- 2026-12-22，从 `661372d` 仅发布 ShotMarker 前端。项目介绍与使用说明已分开，四个入口和 13 个静态资源均返回 HTTP 200，与发布产物逐字节一致。桌面和移动视口均已验证导航和集锦示例。见[发布记录](../archive/2026-12/2026-12-22-shotmarker-intro-release.md)。

- 2026-12-19，仅发布 WebTrace 前端：`e12a338` 同步计时浮窗介绍、支持页和中英隐私政策，`70b9b1e` 将浮窗移至首屏并补充版本与跨窗口说明。三个页面和五个静态资源最终均为 HTTP 200，与最新发布产物逐字节一致。此为官网发布，不代表商店已上架扩展 1.2.0。见[发布记录](../archive/2026-12/2026-12-19-webtrace-1-2-release.md)。
- 2026-12-18，Analytics 和 Hub 的 Skills 栏目已发布，9 个页面入口和 8 个静态资源均与首次发布产物逐字节一致。当天仅追加发布 Hub：首页标题改为 `skill`，列表改为单列，六个详情页分列背景、解决方式并链接到各自的 GitHub 目录。追加发布后 8 个 Hub 页面和 5 个静态资源均返回 HTTP 200 且与新产物逐字节一致。未向生产 Track 写入测试事件。见 [Skills 发布记录](../archive/2026-12/2026-12-18-hub-skills-release.md)。

- 2026-11-24，GlitchTip 升级至 6.2.6，公网健康检查与登录页均返回 HTTP 200。Timeline 事件抽查和 ShotMarker 待核验项见[升级记录](../archive/2026-11/2026-11-24-glitchtip-upgrade.md)。
- 2026-10-27，公开 revision `05e178b` 已合并并推送 main，Backend、Analytics、ShotMarker 前端已发布，Nginx 扩展日志格式配置检查与平滑重载通过。5 个页面和 11 个静态资产均为 200，且与发布产物逐字节一致；新步骤/旧趋势 API 与 Cardgame health 只读检查通过。容器内隔离临时日志验证新旧接收格式，未向生产 Track 写入虚构事件。完整范围和未验收项见[发布记录](../archive/2026-10/2026-10-27-analytics-release-plan.md)。
- 同日从 `441b658` 仅重新发布 ShotMarker 前端，将隐私页两节中英文共四处日志清理说明同步为 App 已实现的正常写入后/导出前清理。四入口及 8 个资源 HTTP 200 且与最终产物逐字节一致；本次追加发布不改 Backend、Nginx、Analytics 或业务留存规则。Chrome 的来源/版本筛选、三流程、未知来源历史趋势、失败空表与隐私新增字段验收见[同日发布记录](../archive/2026-10/2026-10-27-analytics-release-plan.md)。

- 2026-10-19，WebTrace 1.1.0 已在 Chrome 应用商店公开上架；官网与 Hub 的公开 revision `f4e7225` 经各自正常发布流程上线。三个 WebTrace 入口、Hub 首页与作品列表，以及 9 个静态资源均通过公网读取并与本地生产产物逐字节一致。首页商店安装按钮、支持页安装步骤与升级提示、Hub 已上架文案已发布；隐私政策内容与更新日期未改。详情及浏览器验证边界见[发布记录](../archive/2026-10/2026-10-19-webtrace-store-release.md)。
- 2026-10-18，Hub 文档治理文章 100004（公开 revision `92bc2e8`）已发布。首页、文章列表和文章详情的公网 HTML，以及 5 个静态资源，均返回 HTTP 200 并与本地构建产物逐字节一致。详情见[发布记录](../archive/2026-10/2026-10-18-hub-document-governance-article-release.md)。
- 2026-09-29，WebTrace 与 Hub 均通过各自的 `npm --prefix frontend run publish -- <project>` 完成 Git 同步、生产构建、OSS 静态资源上传和 SSH/rsync HTML 发布。公网读取三个 WebTrace 页面、Hub 首页与作品列表及 9 个静态资源，均为 HTTP 200，内容与本地发布产物逐字节一致；新版趋势文案、中英隐私政策、截图和 Hub 介绍已生效。
- 同日使用隔离 Playwright Chromium `151.0.7922.34` 在 1280×800 和 390×844 视口验证上述五个页面，新文案、政策更新日期、截图、标题与链接正确，无横向溢出、图片加载失败、控制台错误或警告。Hub Track 请求被浏览器拦截并模拟 `204`，未写入生产事件，本次未验证生产 Track 接收端。网络超时与身份认证错误的排查顺序见[运行手册](../../RUNBOOK.md#ssh-连接超时)。
- 私有台账记录的 Track 四字段生产切换与验收日期为 2026-08-16。
- 2026-09-29，ShotMarker 通过 `npm --prefix frontend run publish -- shotmarker` 完成 Git 同步、构建、8 个 OSS 静态资源上传和 HTML 发布；只发布该前端，没有修改生产基础设施或写入 Track 数据。四个页面和全部 8 个静态资源经公网 GET 确认为 HTTP 200，且与本地产物逐字节一致；Chrome 中确认首页、支持和隐私页显示 1.3 文案。使用旧 HTML 缓存的首页在强制刷新后更新。官网配图仍是已标注的旧版示意，未替换为 1.3 截图。详情见[发布记录](../archive/2026-09/2026-09-29-shotmarker-content-release.md)。
- 2026-08-20，Hub 的 ShotMarker 作品卡已改为产品名称与产品用途描述，并链接 `/shotmarker/`；`/hub/`、当次 JS/CSS、封面和图标均为 HTTP 200，390×844 视口无横向溢出且浏览器控制台无错误或警告。详情见[发布记录](../archive/2026-08/2026-08-20-hub-shotmarker-card-release.md)。
- 其余线上入口、生产配置、App Store 和 TestFlight 未在本次发布中重新验证。
- 真实 Release/TestFlight ShotMarker 事件上报仍未确认。

操作命令和错误处置见[运行手册](../../RUNBOOK.md)。历史四字段设计见[归档](../archive/2026-08/2026-08-16-track-four-field-trend-redesign-spec.md)。
