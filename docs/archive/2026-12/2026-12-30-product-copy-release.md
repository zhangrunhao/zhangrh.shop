# Hub 作品卡和四个产品页面发布记录

2026-12-30 10:37–10:38（北京时间），从本地 `main` 提交 `89f9f95` 依次发布热量笔记、ShotMarker、WebTrace、CardGame 和 Hub。作品卡各用一句话说明用途，三个产品介绍页和 CardGame 入口改为直接说明功能和用法。未发布 Analytics、Backend、原生 App 或 Chrome 扩展，未改动生产基础设施。

## 发布与核验

- 发布前在 Node.js v24.19.0 下执行 `npm run check`，自动化 9、前端 201、后端 34 项测试通过，lint、类型检查和六站构建通过。
- 各前端分别执行 `npm --prefix frontend run publish -- <project>`，五次 Git 同步均未引入其他改动。以下 11 个入口和 29 个静态资源均经公网 GET 核验，返回 HTTP 200，内容与发布产物逐字节一致。

| 前端 | 核验入口 | 静态资源数 |
| --- | --- | ---: |
| 热量笔记 | [介绍页](https://zhangrh.shop/calorienote/) | 2 |
| ShotMarker | [介绍页](https://zhangrh.shop/shotmarker/)、[使用说明](https://zhangrh.shop/shotmarker/how-to)、[支持](https://zhangrh.shop/shotmarker/support)、[隐私政策](https://zhangrh.shop/shotmarker/privacy) | 13 |
| WebTrace | [介绍页](https://zhangrh.shop/webtrace/)、[支持](https://zhangrh.shop/webtrace/support/)、[隐私政策](https://zhangrh.shop/webtrace/privacy/) | 5 |
| CardGame | [游戏入口](https://zhangrh.shop/cardgame/) | 3 |
| Hub | [首页](https://zhangrh.shop/hub/)、[全部作品](https://zhangrh.shop/hub/products) | 6 |

隔离 Chromium 151.0.7922.34 在 1280×800 和 390×844 下核对 Hub 两页的简介及链接、三个产品介绍页和 CardGame 入口。移动端按预期显示桌面浏览器提示，ShotMarker 示例取消中间片段后显示 2 段、26 秒。未见横向溢出或页面、控制台错误。

浏览器拦截了 6 次 `/track` 请求，未写入生产测试事件。Cardgame 健康检查和 Hub 首页 30 天趋势只读查询正常。未进行实际对战或商店版本核验。
