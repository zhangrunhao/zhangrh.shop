# ShotMarker 项目介绍发布记录

2026-12-22 09:21（Asia/Shanghai），从 `main` 的 `661372d` 仅发布 ShotMarker 前端。[项目介绍](https://zhangrh.shop/shotmarker/)与[使用说明](https://zhangrh.shop/shotmarker/how-to)已分开；[支持](https://zhangrh.shop/shotmarker/support)和[隐私政策](https://zhangrh.shop/shotmarker/privacy)沿用原地址。

## 发布范围

- 同步远端 `main` 后，Node.js 24.19.0 下 `npm run check` 通过：自动化 9 项、前端 198 项、后端 25 项，lint、类型检查和五站构建均成功。
- `npm --prefix frontend run publish -- shotmarker` 未拉入额外变更。上传 13 个静态资源并发布一个 HTML，入口脚本为 `index-CEXeZkfK.js`，样式为 `index-hj8F3_Cv.css`。
- 未发布其他前端、Backend 或原生 App，未修改基础设施或写入 Track 数据。

## 公网核验

- 四个入口及全部 13 个静态资源均返回 HTTP 200，响应内容与本次发布产物逐字节一致。
- 隔离 Chromium 151.0.7922.34 在 1280×800（浅色）和 390×844（深色）下核验四页标题、导航、图片和首页与教程互跳。首页不再显示教程步骤，使用说明保留三步图文。未见横向溢出、图片解码失败、控制台错误或警告。
- 点击示例片段后，已选时长从 3 段 39 秒变为 2 段 26 秒，按空格重新选中后恢复。浏览器检查只访问本站页面和静态资源；未验收商店下载或 App 实机功能。
