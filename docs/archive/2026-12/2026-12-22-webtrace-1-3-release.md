# WebTrace 1.3.0 官网发布记录

2026-12-22，`472985a` 已发布到 [WebTrace 首页](https://zhangrh.shop/webtrace/)、[支持页](https://zhangrh.shop/webtrace/support/)与[中英隐私政策](https://zhangrh.shop/webtrace/privacy/)。本次只部署 `webtrace` 前端，不涉及 Hub、其他项目、后端或基础设施变更。

- 网站区分两个版本：1.2.0 支持时长浮窗，1.3.0 增加「今日打开」。两张截图取自 WebTrace 1.3.0 真实扩展的隔离测试数据，同一演示网站均显示 4 次。政策明确次数复用分析页访问记录。
- Node.js 24.7.0 下 `npm run check` 通过：根自动化 9、前端 198、后端 25 项测试，前端 lint、类型检查和五站构建通过。WebTrace 定向 13 项通过。
- `npm --prefix frontend run publish -- webtrace` 完成生产构建和五项静态资源上传后，HTML 发布连接中断。恢复连通并核对原始产物后，执行 `npm --prefix frontend run deploy -- webtrace` 续传三份 HTML。公网三页与五个资源均与发布产物逐字节一致。
- 隔离 Chromium 151.0.7922.34 在 1280×800 和 390×844 核对本地及公开页面，验证版本说明、截图、安装入口、计数及跨日说明和两段中英政策，无横向溢出或控制台错误、警告。官网上线不代表扩展已在商店公开。后续部署情况见[部署与生产边界](../../current/deployment.md)。
