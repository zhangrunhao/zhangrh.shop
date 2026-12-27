# zhangrh.shop

`zhangrh.shop` 是个人主页与独立项目的统一代码仓库，包含六个 Vite 前端和一个 Node/Express 后端。

## 在线入口

以下为公开入口，发布与验证记录见[部署与生产边界](./docs/current/deployment.md#外部状态带日期事实)。

- [Hub](https://zhangrh.shop/hub/)：个人主页、作品、[Skills](https://zhangrh.shop/hub/skills) 与文章入口。
- [Cardgame](https://zhangrh.shop/cardgame/)：抽 5 选 3 的回合制卡牌 Demo。
- [ShotMarker](https://zhangrh.shop/shotmarker/)：ShotMarker 产品介绍与帮助页面。
- [Analytics](https://zhangrh.shop/analytics/)：按项目、事件和时间范围查看每日 PV/UV 趋势。
- [WebTrace](https://zhangrh.shop/webtrace/)：本地优先的网站时间追踪器、使用支持与隐私说明。
- [热量笔记](https://zhangrh.shop/calorienote/)：iPhone 饮食记录应用介绍与上架预告。

## 组件职责

| 目录 | 职责 |
| --- | --- |
| `frontend/project/hub` | 主站、作品、[个人 Skills](./docs/current/project.md#hub-skills实现事实) 与文章展示 |
| `frontend/project/cardgame` | Cardgame 浏览器界面与 WebSocket 客户端 |
| `frontend/project/shotmarker` | ShotMarker 产品页面 |
| `frontend/project/analytics` | 必选单事件的逐日 PV/UV 趋势 |
| `frontend/project/webtrace` | WebTrace 产品介绍、支持与隐私政策 |
| `frontend/project/calorienote` | [热量笔记](./docs/current/project.md#热量笔记公开内容实现事实) iPhone 应用介绍与上架预告 |
| `frontend/common` | 前端项目共用的设备标识与埋点代码 |
| `backend` | Cardgame HTTP/WebSocket、Track 只读查询和[热量笔记备份写入](./docs/current/backend.md#热量笔记自动备份)（开发期自用） |
| `automation/publish` | 根目录的交互式启动与发布脚本；相关测试由根 `npm test` 和 `npm run check` 调用 |

## 本地准备

项目要求 Node.js 24。前端和后端不是 npm workspace，需要分别安装锁文件依赖：

```bash
npm --prefix frontend ci
npm --prefix backend ci
```

## 常用命令

在仓库根目录执行：

```bash
# 交互式选择并启动前端项目或后端
npm run dev

# 运行根自动化、前端和后端测试
npm test

# 运行测试、lint、类型检查和全部前端构建
npm run check

# 交互式选择并发布前端项目或后端
npm run publish
```

## 文档入口

- [项目文档总入口](./docs/README.md)
- [本地运行与发布手册](./RUNBOOK.md)
- [部署与生产边界](./docs/current/deployment.md)
- [Track 埋点与趋势](./docs/current/track.md)
- [Automation](./docs/current/automation.md)
- [Backend](./docs/current/backend.md)
- [Hub 文章目录规则](./frontend/project/hub/content/articles/README.md)
- [Cardgame 规则与开发说明](./frontend/project/cardgame/README.md)
