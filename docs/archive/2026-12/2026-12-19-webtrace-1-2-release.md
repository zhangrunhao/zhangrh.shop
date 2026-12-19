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
