# WebTrace 1.2.0 官网发布记录

2026-12-19 15:07（Asia/Shanghai），从 `main` 的 `e12a338` 仅发布 WebTrace 前端。浮窗说明标注 1.2.0 起提供；当日核验的商店公开版本仍为 1.1.0。官网发布不等于扩展上架。

## 发布范围

- Node.js v24.19.0 下 `npm run check` 通过：自动化 9 项、前端 198 项、后端 25 项，lint、类型检查和五站构建通过。
- `npm --prefix frontend run publish -- webtrace` 的 Git 同步未引入额外改动。上传五个静态资源，发布三个 HTML 入口，入口脚本为 `index-DXTZHlrx.js`。
- 未发布其他前端或 Backend，未修改基础设施或写入 Track 数据。

## 公开核验

- [首页](https://zhangrh.shop/webtrace/)、[支持页](https://zhangrh.shop/webtrace/support/)和[隐私政策](https://zhangrh.shop/webtrace/privacy/)及五个静态资源最终均返回 HTTP 200，逐字节匹配本地发布产物。静态资源请求出现过 TLS 连接失败和超时，重试后通过。支持和隐私的无尾斜杠链接均经一次跳转到正确页面。
- 使用 pi-chrome 在日常 Google Chrome 159 中核对首页版本说明、图片资源和商店链接、支持页浮窗章节、中英政策日期与拖动、保存和删除说明。三页在 1349px 视口均未发现横向溢出。未启动测试浏览器，未做扩展功能人工验收。
- 政策数据与[扩展仓库隐私政策](https://github.com/zhangrunhao/chrome_plugin_time_tracker/blob/4794267/PRIVACY.md)按标题、段落、列表项及链接文字核对，49 项内容一致。商店提交及审核状态由扩展仓库维护。

## 16:17 首屏更新与公网复核

- 2026-12-19 16:17（Asia/Shanghai），从 `main` 的 `70b9b1e` 追加发布 WebTrace 前端。首页首屏改为真实计时浮窗截图，标明安装版本要求，分析页截图移至趋势说明；支持页补充版本查看、移动标签页和最小化计时说明。未改动扩展、商店或其他站点。
- Node.js 24.19.0 下 `npm run check` 通过，232 项测试、lint、类型检查、五站构建均成功。`npm --prefix frontend run publish -- webtrace` 未拉入额外改动，入口脚本为 `index-CWhAZeyG.js`。
- 公网三个入口与五个静态资源均返回 HTTP 200，内容逐字节匹配本次发布产物。支持和隐私短地址分别经一次跳转到目录地址。初次核验中，支持短地址、首页及浮窗图片曾返回空响应，重试成功；原因未确认。
- 隔离 Chromium 151.0.7922.34 在 1280×800、390×844 和 320×700（深色）复核公网三页。首屏可见浮窗，商店链接正确，截图可解码，`#timer` 与 `#reports` 正确定位，中英政策保留位置偏好和删除说明。成功复测时无横向溢出、控制台错误或警告。
