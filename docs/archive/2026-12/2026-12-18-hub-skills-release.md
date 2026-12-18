# Hub Skills 与 Analytics 发布记录

2026-12-18（北京时间），按用户授权依次发布 Analytics 和 Hub。发布使用 `main` 上以 `b9776e4` 为基线的工作区，包含尚未提交的 Skills 变更，两个发布脚本的 `git pull` 均未引入更新。前端源码清单与校验值在检查后和两次发布后保持一致。

## 发布范围

- 使用 Node.js v24.19.0 执行 `npm run check`：自动化 9、前端 196、后端 25 项测试通过，lint、类型检查和五站构建通过。另行运行 Analytics 的 9 项 TSX 测试，全部通过。
- `npm --prefix frontend run publish -- analytics`：上传 3 个静态资源并同步 HTML，入口脚本 `index-C5eSeZ_F.js`。
- `npm --prefix frontend run publish -- hub`：上传 5 个静态资源并同步 HTML，入口脚本 `index-D9ZhLk8u.js`。
- 未发布 Backend、修改生产配置或同步个人 Skill 源码。未执行 Git 提交或推送。

## 公网只读核验

- Hub 首页、[Skills 列表](https://zhangrh.shop/hub/skills)、六个详情页和 [Analytics](https://zhangrh.shop/analytics/) 共 9 个入口，以及上述 8 个静态资源，均返回 HTTP 200，内容与各自发布产物逐字节一致。
- Chromium 151.0.7922.34 在 1280×800 和 390×844 下确认三项首页精选、六项列表顺序、桌面双列与移动单列、详情标题和正文，无横向溢出或控制台错误、警告。浏览器拦截了全部 16 次 `/track` 请求并模拟 204，事件名符合[事件目录](../../current/track.md#hub-与-cardgame)。未验证生产写入链路。
- 桌面端 Analytics 提供全部 7 个 Skills 事件。对首页、Skills 列表和英文视频精读详情分别查询 30 天趋势，均返回 HTTP 200，天数及 PV/UV 约束正确。

## 17:19 追加发布 Hub

- 仅执行 `npm --prefix frontend run publish -- hub`，未重新发布 Analytics 或 Backend。仍使用 `b9776e4` 基线上的工作区，`git pull` 未引入更新。发布前 `npm run check` 通过（自动化 9、前端 197、后端 25 项），发布后前端源码校验值不变。
- 新入口脚本为 `index-fSZGOGiK.js`，样式为 `index-BDb4reul.css`。首页、列表、六个详情页及 5 个静态资源均返回 HTTP 200，与本次产物逐字节一致。
- Chromium 在 1280×800 和 390×844 下确认首页栏目标为 `skill`、列表均为单列、每个详情页均有“背景”“如何解决”和对应的 GitHub 链接。六个公开目录逐项请求均为 HTTP 200。无横向溢出或控制台错误、警告，16 次测试埋点全部在浏览器内拦截。
