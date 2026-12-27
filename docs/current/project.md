# 项目与组件

`zhangrh.shop` 是个人主页与独立项目的公开代码仓库，包含六个 Vite 前端和一个 Node/Express 后端。WebTrace 官网已同步 1.3.0 浮窗打开次数和中英隐私说明；2026-12-22 核验商店公开版本为 1.2.0，1.3.0 尚在审核。官网实际部署验证见[部署与生产边界](./deployment.md)。ShotMarker 于 2026-12-22 发布独立项目介绍，原使用说明保留在 `/shotmarker/how-to`，隐私说明最近于 2026-10-27 更新。

## 当前范围（实现事实）

- Hub：个人主页、作品列表、个人 Skills 和 Markdown 文章；ShotMarker、WebTrace 与热量笔记作品卡均介绍产品用途并链接各自的产品入口。
- Cardgame：回合制卡牌 Demo；在 Hub 中标记为暂停维护，独立页面仍保留。
- ShotMarker：产品介绍、帮助和隐私说明。
- Analytics：按项目、事件、时间范围和 PV/UV 口径查看逐日趋势。
- WebTrace：网站时间追踪器的产品介绍、使用支持和中英双语隐私政策。
- 热量笔记：iPhone 饮食记录应用的产品介绍与上架预告。
- Backend：Cardgame HTTP/WebSocket 服务、Track 只读趋势与 ShotMarker 步骤查询，以及[热量笔记自动备份](./backend.md#热量笔记自动备份)写入（仅本机验证，官网不调用）。

## Hub Skills（实现事实）

- 首页的 `skill` 区域展示博客写作、项目文档治理和英语日记批改。`/hub/skills` 在桌面和移动端均为单列，另展示简历结构设计、简历项目经历和英文视频精读。详情地址为 `/hub/skills/<slug>`，未知条目显示 404。
- [Skills 配置](../../frontend/project/hub/shared/skills.ts)维护顺序、固定短名、Skill 标识、卡片问题和首页精选。`frontend/project/hub/content/skills/<slug>/index.md` 的一级标题为名称，首段为“背景”，后续段落为“如何解决”，支持行内代码。
- 详情页仅在配置了 `sourceUrl` 时显示 GitHub 链接。六项均指向 [zhangrh-agent-skills](https://github.com/zhangrunhao/zhangrh-agent-skills/tree/main/skills) 下各自的公开目录，2026-12-18 逐项核验可访问。
- 列表和每个详情页分别统计访问量，见 [Track 事件目录](./track.md#hub-与-cardgame)。

## 热量笔记公开内容（实现事实）

- [独立介绍页](../../frontend/project/calorienote/index.html)提供静态 HTML，禁用脚本也能阅读。首屏写明「正在开发中 · 预计近期上架 App Store」，不提供下载链接。该提示是发布计划，不代表已提交审核或上架。
- 页面使用 App 图标和虚构的早餐记录，介绍先记后补、复用常用食物和历史记录、按日周月回看热量、记录体重、离线记录与手动备份恢复。示意中的未填热量不计入合计。网页不接收饮食或体重输入，不发送 Track 请求。

## WebTrace 公开内容（实现事实）

- 首页与支持页链接原[Chrome 应用商店条目](https://chromewebstore.google.com/detail/webtrace/efpighgeknabppbmfjpkfmebmnmckpgj)。首页首屏展示「今日 / 本次 / 今日打开」浮窗，注明时长需要 1.2.0、打开次数需要 1.3.0 或更高版本；分析页截图用于解释 14 天双线趋势。
- 支持页说明如何查看安装版本、跨窗口移动标签页无需刷新、最小化时暂停计时，以及跨午夜、同站子标签、刷新、拖动、全屏与删除行为。保留从旧版 TimeTracker 升级需重新配置网站的提示。
- 2026-12-22，[首页](https://zhangrh.shop/webtrace/)、[支持页](https://zhangrh.shop/webtrace/support/)与[中英隐私政策](https://zhangrh.shop/webtrace/privacy/)已同步「今日打开」。同站总次数与分析页使用相同访问记录，跨午夜浏览不算新打开。见[发布记录](../archive/2026-12/2026-12-22-webtrace-1-3-release.md)。
- 从公开仓库 revision `0c83897` 起，`/webtrace/`、`/webtrace/support/` 和 `/webtrace/privacy/` 分别提供产品与使用说明、问题排查和中英双语隐私政策；未知产品内路径在 SPA 内显示 WebTrace 自己的 404。无尾斜杠的支持和隐私地址由生产服务器规范化到对应目录地址。
- 首页说明 WebTrace 记录已配置网站的名称、可注册主域名、打开与结束时间、有效观看区间和时长。用户拖动浮窗时临时处理指针坐标，只保留每站选定的靠边方向及距离，不保存拖动轨迹。数据留在本机当前 Chrome 配置文件中，不上传、不出售、不用于广告或与第三方共享。
- 隐私政策说明用途、`chrome.storage.local`、`chrome.storage.session`、IndexedDB、默认长期保留、按网站永久删除历史、卸载删除、权限理由和 Chrome Web Store Limited Use 规则；完整 URL 只在内存中用于解析主机名，不持久化路径、查询或页面内容。
- 首页、支持页、隐私政策和 Hub 作品卡说明次数与时长同图展示、默认最近 14 天、可按周回看更早记录；支持页补充前后周按钮、回到最新、悬停整条指标与每日数值高亮，以及完整日期浮层。
- 中英隐私政策的生效日期仍为 2026-09-03，政策与支持页更新日期为 2026-12-22。政策区分挂载浮窗所需的页面结构与网页内容采集，说明位置仅用于恢复布局、重拖覆盖、删历史保留、卸载移除。
- WebTrace 官网不调用 Backend 或 Track，不提供账号、表单提交、远程字体、远程脚本或第三方嵌入。
- 首页沿用 128×128 品牌图标。仪表盘与网页浮窗两张截图均来自隔离配置中加载的真实 1.3.0 扩展，网站与历史均为合成数据。
- 2026-12-22，WebTrace 发布提交 `472985a` 在 Node.js 24.7.0 下通过 `npm run check`（9 项自动化、198 项前端、25 项后端测试，lint、类型检查和五站构建）。隔离 Chromium 151.0.7922.34 在 1280×800 与 390×844 下核验本地及公网三页，版本、截图、商店链接和中英政策变更正确，无横向溢出或控制台错误、警告。
- 2026-09-29 发布后，三个 WebTrace 页面、Hub 首页与作品列表及 9 个静态资源均返回 HTTP 200，内容与本地发布产物逐字节一致。隔离 Chromium `151.0.7922.34` 在 1280×800 与 390×844 视口验证新文案、政策更新日期、截图、标题与链接，无横向溢出、图片加载失败或控制台错误、警告；Hub 的 Track 请求在浏览器中拦截并模拟响应，未写入生产事件。发布范围见[部署与生产边界](./deployment.md)。
- 从公开仓库 revision `83187cb` 起，Hub 首页精选与作品列表均展示 WebTrace `Active` 卡片，排在 ShotMarker 之后，链接稳定产品入口 `/webtrace/`；封面复用 WebTrace 已确认的高清品牌宣传图，不含真实用户数据。

## ShotMarker 公开内容（实现事实）

- `/shotmarker/` 独立介绍篮球训练打点与集锦，`/shotmarker/how-to` 保留图文使用说明，`/shotmarker/support` 和 `/shotmarker/privacy` 分别提供支持与中英隐私政策。四页共用导航。初始 HTML 的标题和描述对应项目介绍，客户端按路由更新元数据。
- 首页用三个互不重叠的示例片段展示取舍与总时长，每段按默认打点前 9 秒、后 4 秒计算。示例不访问用户视频，不保存选择。设备示意和片段缩略图取自 Hub 的 ShotMarker 封面，导航图标来自 [ShotMarker App 图标](https://github.com/zhangrunhao/ShotMarker/blob/189531990e9a6b6f19349301214c1531d25a49a4/ShotMarker/Assets.xcassets/AppIcon.appiconset/AppIcon-60%402x.png)。
- 首页链接[美区 App Store](https://apps.apple.com/us/app/shotmarker/id6765859836)。2026-12-22 通过 Apple 美区查询接口核对应用 ID 与 Bundle ID；本次网络访问商店网页会跳转至中国区首页，不代表其他地区可下载。
- 2026-09-29 按 ShotMarker 1.3 当前代码同步公开文案：从训练选择视频与默认时长、调整序数样式，到保存可编辑任务、逐片段预览和调整范围、确认保留或排除、生成和保存成片。
- 使用说明与支持 FAQ 明确生成需保持前台；进入后台会停止排队及运行中的生成，之后需手动重新生成。停止、失败或编辑保留任务及已有成片，重新生成成功后才替换；“当前成片不包含最新修改”说明旧成片尚未包含编辑结果。
- 首页与使用说明提示从 1.3 之前的版本升级后，首次启动会清理旧的 App 本地数据且不自动迁移，建议提前将需要保留的成片保存到系统相册。支持和中英隐私页同步清理范围，并区分不受影响的系统照片库、HealthKit 和 App 外导出文件，以及之后正常保留的新数据。页面说明具体可用版本以 App Store 为准。
- 隐私页继续区分第一方产品 Analytics、Sentry Cocoa 9.26.0 到开发者自管 GlitchTip 的精简错误与崩溃上报，以及主动分享的完整本地诊断日志；保留 SDK 技术上下文、独立安装范围标识和源 IP 保留未核验边界。政策披露来源、自用、版本及步骤字段；本地日志说明与 App 实现一致：正常写入后及准备导出时，按日志日期清理过期或最早文件，执行 14 天窗口和 30 MiB 总量限制。最后更新为 2026-10-27，原生效日期保持 2026-08-19；来源与步骤字段及本地日志说明均已于当日发布，四个入口及 8 个资源与最终发布产物逐字节一致，详见[发布记录](../archive/2026-10/2026-10-27-analytics-release-plan.md)。
- 使用说明的配图仍是旧版基础操作示意，页面已显著标注；尚未替换为 1.3 截图。已完成任务截图来自仅含合成预览数据的临时模拟器。
- Hub 的作品卡使用名称 `ShotMarker`、描述“训练时用 Apple Watch 给精彩投篮打点，结束后在 iPhone 上把训练视频整理成集锦。”，并链接默认产品入口。
- 2026-09-29 发布后，四个 ShotMarker 路由和全部 8 个静态资源均返回 HTTP 200，内容与本地发布产物逐字节一致；Chrome 确认首页、支持和隐私页的新文案。桌面及 390×844 本地预览核对了排版；本次不包含 App 实机功能或生产上报链路验证。详情见[发布记录](../archive/2026-09/2026-09-29-shotmarker-content-release.md)。

## 组件边界（实现事实）

| 路径 | 职责 |
| --- | --- |
| `frontend/project/hub` | 主页、作品、Skills 和文章 |
| `frontend/project/cardgame` | Cardgame 页面和 WebSocket 客户端 |
| `frontend/project/shotmarker` | ShotMarker 产品页面 |
| `frontend/project/analytics` | Track 趋势与 ShotMarker 来源/步骤页面 |
| `frontend/project/webtrace` | WebTrace 产品、支持与隐私页面 |
| `frontend/project/calorienote` | 热量笔记产品介绍页 |
| `frontend/common` | 共用设备标识和埋点发送 |
| `backend` | Cardgame 服务、Track 只读聚合查询和热量笔记备份写入 |
| `automation/publish` | 交互式启动与发布入口 |

前端与后端分别维护依赖和锁文件，不是 npm workspace。

## 有效决定

- 公开代码、接口、测试和部署契约由本仓库维护。
- 服务器、网络、证书和实际生产配置由独立私有台账维护；公开仓库只保留理解公开契约所需的摘要。
- 跨仓库的同一项当前事实只保留一个权威来源，其他仓库只保留必要摘要或链接。
- 密码、私钥、Token 和 `.env` 实际值不进入文档仓库。
- Hub 文章和 Skill 介绍属于产品内容，不进入项目文档的 Change 生命周期。
- Skills 展示个人遇到的问题和解决思路，详细过程留给博客。详情地址不随本地 Skill 改名而变化。源码由作者选择公开，网站链接到对应的 GitHub 目录，不自动读取或同步本地 Skill，不提供下载包。
- ShotMarker 的默认产品入口 `/shotmarker/` 用于独立项目介绍，使用说明单独保留在 `/shotmarker/how-to`；支持页固定保留在 `/shotmarker/support`。
- Hub 的 ShotMarker 作品卡表示完整产品，不以 Support 命名或只描述支持与隐私页面，并链接默认产品入口。
- Hub 的 WebTrace 作品卡表示完整产品，文案聚焦本机统计、按周回看的 14 天双线趋势与访问明细，并链接默认产品入口 `/webtrace/`。
- WebTrace 的稳定公开入口为 `/webtrace/`，支持和隐私政策固定保留在 `/webtrace/support` 与 `/webtrace/privacy`；官网不新增 Track 数据采集。
- 热量笔记使用独立入口 `/calorienote/`。Hub 首页精选依次为热量笔记、ShotMarker、WebTrace；全部作品按相同顺序展示这三项，最后保留 CardGame。热量笔记在两处均标注「开发中」。

详细入口见[根 README](../../README.md)。

## 当前主题

- [开发与质量](./development.md)
- [部署与生产边界](./deployment.md)
- [Track 埋点与趋势](./track.md)
- [Automation](./automation.md)
- [Backend](./backend.md)
