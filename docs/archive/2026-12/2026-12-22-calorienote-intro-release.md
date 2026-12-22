# 热量笔记官网与 Hub 作品卡发布记录

2026-12-22 17:23（北京时间），从已推送至 `main` 的 `d557d8f` 先发布[热量笔记官网](https://zhangrh.shop/calorienote/)，确认入口、样式和图标可用后再发布 [Hub 首页](https://zhangrh.shop/hub/)与[全部作品](https://zhangrh.shop/hub/products)。

## 发布范围

- 发布前在 Node.js v24.7.0 下执行 `npm run check`，自动化 9、前端 201、后端 25 项测试全部通过，前端 lint、类型检查及六站构建通过。
- `npm --prefix frontend run publish -- calorienote` 发布一个 HTML 和两个静态资源。`npm --prefix frontend run publish -- hub` 发布一个 HTML 和六个静态资源。两次 Git 同步均未引入其他变更。
- 未发布其他前端、后端或原生 App，未改动生产基础设施。官网中的「正在开发中 · 预计近期上架 App Store」是预告；未提交或核验商店版本。

## 公网只读核验

- 三个页面入口和八个静态资源均返回 HTTP 200，与各自发布产物逐字节一致。
- 在隔离 Chromium 151.0.7922.34 的 1280×800 与 390×844 视口下，首页精选与全部作品均显示「开发中」，CardGame 仅保留在全部作品中。从两处点击均在新标签页打开介绍页，Tab 和 Enter 可返回作品列表。禁用脚本仍能看到首屏预告，未出现下载链接。
- 两种视口下的官网、精选区和作品列表共六张截图均与本地验收截图一致。未见横向溢出、图片加载失败、控制台错误或警告。
- 浏览器拦截了 Hub 的八次 `/track` 请求和八次第三方统计脚本请求，未写入生产测试事件。热量笔记官网没有发送 Track 请求。Cardgame 健康检查和 Hub 首页 30 天趋势只读查询正常。
