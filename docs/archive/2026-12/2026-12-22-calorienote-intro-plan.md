# 热量笔记独立官网与作品卡 Implementation Plan

> 2026-12-22：已完成开发和本地验收，未发布。验证范围见[开发与质量](../../current/development.md#最近验证)。

**Goal:** 从 Hub 首页和全部作品进入热量笔记独立官网，让访客看懂如何记饮食、回看热量，并知道 App 仍在开发。

**Architecture:** 官网只展示一个页面，用静态 HTML 和 CSS 直接呈现文案和 iPhone 示意，不依赖客户端脚本。复用 Vite 的 `createProjectConfig`，开发和发布菜单自动发现目录，只需显式扩展完整构建。Hub 继续用同一份作品数据和状态组件，不新增详情路由。

**Tech Stack:** Node.js 24、Vite 7、HTML、CSS、Hub 现有 React 19 / TypeScript / Tailwind、`node:test`。不增加项目依赖。

**Spec:** [热量笔记独立官网与作品卡](./2026-12-22-calorienote-intro-spec.md)

## Global Constraints

- 命令从仓库根目录执行，先用 `node -v` 确认 `v24.*`。只在本仓库改动，iOS 仓库仅供核对和取图，构建不依赖它。
- 作品卡和首屏逐字使用设计稿文案。预告「正在开发中 · 预计近期上架 App Store」是文字，不写日期、审核进度，不放下载入口。
- 只用虚构数据，不做网页录入、埋点、支持或隐私页。不修改 App、后端和生产配置，不发布或提交商店。

## Review Focus

1. 直接访问或禁用脚本仍能看到开发预告，不会误认为已经上架。
2. 有一笔热量未填时只合计已知值，不显示剩余量，不把「未填」写成 0。
3. 窄屏先看到预告，示意与数字不溢出；桌面保留左右两栏。
4. 本地和静态资源域名两种构建下，样式与图标都能定位，返回链接仍指向 Hub。
5. 两处作品卡均显示「开发中」，在新标签页打开同一个官网；CardGame 只留在全部作品。

---

### Task 1：可独立构建的预告页

**Files:** 在 `frontend/project/calorienote/` 新建 `index.html`（内容和示意）、`styles.css`（排版）、`assets/icon.png`、`vite.config.ts`、`page.test.mjs`；修改 `frontend/package.json:19`。

**Interfaces:** 使用 `frontend/vite.config.ts` 的 `createProjectConfig({ projectRoot: string })`。产出 `frontend/dist/calorienote/index.html` 和 `static/`，入口 `/calorienote/`，返回 `/hub/products`。

- [x] **1.1 先写内容测试。** 在 `page.test.mjs` 中用 `node:test` 和 `node:assert/strict`，`read(path)` 用 `readFileSync(new URL(path, import.meta.url), 'utf8')` 读取相对文件。

```js
test('完整构建包含热量笔记', () => {
  assert.match(JSON.parse(read('../../package.json')).scripts['build:all'], /npm run build calorienote\b/)
})
test('初始 HTML 说明开发状态，只链接回作品列表', () => {
  const html = read('./index.html')
  assert.match(html, /<title>热量笔记 · iPhone 饮食记录（开发中）<\/title>/)
  assert.match(html, /name="description"\s+content="热量笔记[^"<>]*开发中[^"<>]*"/)
  assert.match(html, /<h1[^>]*>热量笔记<\/h1>/)
  const intro = html.split('<body')[1]?.split('<figure')[0] ?? ''
  assert.ok(intro.includes('先记下来，慢慢养成习惯。'))
  assert.ok(intro.includes('记录每天的饮食和体重，快速复用常吃的食物，回看自己的热量变化。'))
  assert.ok(intro.includes('正在开发中 · 预计近期上架 App Store'))
  assert.deepEqual([...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]), ['/hub/products'])
  assert.doesNotMatch(html, /<(?:script|button|form|input)\b|已上架|立即下载|apps\.apple\.com/i)
})
test('示例只合计已知热量', () => {
  const figure = read('./index.html').match(/<figure\b[^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? ''
  const text = figure.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  for (const item of ['开发中界面 · 示例数据', '豆浆一杯 未填', '鸡蛋三明治 320', '香蕉一根 130',
    '已知热量 450 kcal', '1 笔热量未填，未计入']) assert.ok(text.includes(item), item)
  assert.doesNotMatch(text, /剩余|超出|豆浆一杯 0/)
})
```

- [x] **1.2 验证失败。** `node --test frontend/project/calorienote/page.test.mjs` 应报告缺少构建目标和页面文件。
- [x] **1.3 接入构建。** 按 `frontend/project/shotmarker/vite.config.ts` 传当前项目绝对目录，在 `build:all` 末尾追加 `&& npm run build calorienote`。不改共享配置、菜单或发布脚本。
- [x] **1.4 准备图标。** 从 `../calorie_note/apps/ios/Assets.xcassets/AppIcon.appiconset/AppIcon.png` 用 `magick` 等比缩为 256×256、去除元数据，存入上述 `assets/icon.png`，供 favicon 和标题旁图标复用。
- [x] **1.5 编写 `index.html`。** 设置 `zh-CN`、viewport、标题与描述。`main` 先放首屏文案，再用 `figure` 和 `figcaption` 展示虚构首页：目标 1,800 kcal、已知 450 kcal、四分之一蓝环、体重行及上述三笔明细。下方依次说明先记豆浆再补热量、次日从常用或历史记录点「＋」复用且不改原记录、按日周月看热量、无需注册即可离线记录和手动备份与恢复；不画体重趋势。`footer` 放「返回作品列表」。
- [x] **1.6 编写 `styles.css`。** 用米白 `#fcfbf6`、深蓝 `#172339`、蓝 `#1e48aa` 和系统宋体标题。文案在前，宽屏用 Grid 左文右图，窄屏单列。数字等宽右对齐，圆环不替代文字；图标预留尺寸，链接保留键盘焦点。
- [x] **1.7 验证通过。** 重跑 1.2，三项通过。
- [x] **1.8 核对两种构建。** 运行 `npm --prefix frontend run build -- calorienote`，再用 `out=$(mktemp -d) && ZHANGRH_SHOP_PUBLISH_OSS_ASSETS=1 npm --prefix frontend run build -- calorienote --outDir "$out"` 只构建不上传。比较两个 `index.html`：CSS、图标分别位于 `/calorienote/static/` 和 `https://static.zhangrh.shop/zhangrh-shop/calorienote/static/`，文件存在、返回链接不变。

### Task 2：Hub 作品入口和跨页验收

**Files:** 以下相对 `frontend/project/hub/`：修改 `types.ts:1`、`components/work-card.tsx:5-15`、`data/works.json`、`data/home.json`；新增 `assets/works/20261222_calorienote/cover.webp`。测试涉及 `data/{home,works}.test.mjs`、`shared/work-assets.test.mjs`、`pages/{list-pages,works-pages-render}.test.mjs`。

**Interfaces:** 复用 Task 1 的入口和图标。新增 `WorkStatus` 值 `developing`；`WorkStatusBadge({ status }: { status: WorkStatus })` 与 `resolveWorkAsset(relativePath: string): string` 不改签名。`WORKS` 和 `FEATURED_WORKS` 仍由 `shared/data.ts` 生成。

- [x] **2.1 先更新五份测试。** `home` 断言精选；`list-pages` 和 `works` 都将新 ID 插入 WebTrace 后。`works` 更新链接表、状态白名单和排序后的资源目录，原 CardGame 断言移至下标 3。`work-assets` 将新封面加入 `coverPaths`。`works-pages-render` 将 `developing: '开发中'` 加入两处标签映射，在 `expectations` 添加同一标签和 `['bg-blue-50', 'border-blue-200', 'text-blue-700']`。保留新标签页、`noreferrer`、不嵌套链接和旧状态检查。

```js
// 在对应的现有测试中使用各自读取的数据。
assert.deepEqual(data.featuredWorkIds, ['20260517_shotmarker', '20260903_webtrace', '20261222_calorienote'])
assert.deepEqual(works.map(w => w.name), ['ShotMarker', 'WebTrace', '热量笔记', 'CardGame'])
assert.deepEqual(works[2], {
  id: '20261222_calorienote', name: '热量笔记', status: 'developing',
  summary: '在 iPhone 上记饮食和体重。常吃的食物点一下就能再记一笔，热量可以稍后补。预计近期上架 App Store。',
  link: 'https://zhangrh.shop/calorienote/', coverImage: 'works/20261222_calorienote/cover.webp',
})
```

- [x] **2.2 验证失败。** 在 Bash 运行以下命令，应在新顺序、封面和徽章处失败，不是文章准备失败。

```bash
npm --prefix frontend test -- project/hub/data/{home,works}.test.mjs \
  project/hub/shared/work-assets.test.mjs project/hub/pages/{list-pages,works-pages-render}.test.mjs
```

- [x] **2.3 制作封面。** 使用 Task 1 的餐叉 C 图标和蓝色餐盘圆环合成 1600×1000 WebP，主体居中，留出左上角徽章位置；不要将预告文字烘焙进图片。
- [x] **2.4 接入卡片。** 扩展 `WorkStatus` 和两张状态映射表，新徽章用 2.1 的标签和颜色。按 2.1 填写数据，保留其他作品内容和现有页面组件。
- [x] **2.5 验证通过。** 重跑 2.2，五个文件均通过。再运行 `npm run check`，要求根自动化、前后端测试、lint、类型检查及六站构建全部通过。
- [x] **2.6 启动本地预览。** 两个终端分别运行 `npm --prefix frontend run preview -- calorienote --host 127.0.0.1 --port 4173 --strictPort` 和 `npm --prefix frontend run preview -- hub --host 127.0.0.1 --port 4174 --strictPort`。用隔离 Playwright 上下文将 `https://zhangrh.shop` 的 `/calorienote/` 和 `/hub/` 前缀请求按原路径映射到对应本地预览，模拟 Hub `/track` 为 204，禁止其他外网请求。
- [x] **2.7 两种视口逐一验收。** 390×844 和 1280×800 下，从 `/hub/`、`/hub/products` 分别点击新卡片，确认各打开一个 `/calorienote/` 新标签。检查顺序、徽章、封面裁切、首屏预告完整可见、手机先文后图及桌面左右布局。核对示意 `320 + 130 = 450 kcal`、豆浆未计入。检查三页 `scrollWidth <= clientWidth`、图片正常、无控制台错误，官网无 Track；用 Tab 和 Enter 返回作品列表。禁用脚本直接打开官网仍能读到预告。结束本次预览。
- [x] **2.8 同步事实与归档。** 更新 `README.md`、`RUNBOOK.md` 和 `docs/current/{project,development,deployment}.md` 的组件、构建与入口，区分本地验证和未核验的公网状态，不改历史记录。完成后将同名 spec、plan 移入 `docs/archive/2026-12/`，修正 spec 的相对链接与 `docs/README.md` 的当前变更入口。
- [x] **2.9 交付检查。** 核对改动文档的本地链接和标题锚点，执行 `git diff --check`、`git status --short`，核对新增文件和验证记录；不自动提交、推送或部署。
