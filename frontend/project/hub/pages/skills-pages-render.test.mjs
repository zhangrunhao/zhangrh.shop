import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const skills = [
  ["write-blog", "博客写作", "不像是我写的", "表达习惯和写作偏好"],
  ["manage-project-docs", "项目文档治理", "互相矛盾", "区分项目现状"],
  ["structure-resume", "简历结构设计", "重复描述", "目标岗位"],
  ["write-resume-project", "简历项目经历", "技术能力", "个人贡献"],
  ["correct-english-diary", "英语日记批改", "不知道怎么说", "自己修改"],
  ["prepare-video-transcript", "英文视频精读", "拆成好几段", "时间戳"],
];

const skillLinks = (html) => Array.from(
  html.matchAll(/href="\/hub\/skills\/([^"/]+)"/g), (match) => match[1],
);

test("Hub Skills navigation, public content and page views", async (t) => {
  const cacheDir = await mkdtemp(path.join(os.tmpdir(), "hub-skills-"));
  const server = await createServer({
    appType: "custom",
    base: "/hub/",
    cacheDir,
    configFile: fileURLToPath(new URL("../vite.config.ts", import.meta.url)),
    logLevel: "silent",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false },
  });
  t.after(async () => {
    await server.close();
    await rm(cacheDir, { force: true, recursive: true });
  });
  const { App } = await server.ssrLoadModule("/app.tsx");
  const { resolveRoute } = await server.ssrLoadModule("/shared/route.ts");
  const { resolveHubPageEvent } = await server.ssrLoadModule("/shared/tracking.ts");
  const renderPath = (pathname) => {
    globalThis.window = { location: { pathname } };
    try {
      return renderToStaticMarkup(createElement(App));
    } finally {
      delete globalThis.window;
    }
  };

  await t.test("home features three Skills between works and articles", () => {
    const html = renderPath("/hub/");
    const section = html.slice(
      html.indexOf('id="featured-works"'),
      html.indexOf('id="featured-articles"'),
    );
    assert.match(section, /<h2[^>]*>skill<\/h2>/);
    assert.match(section, /href="\/hub\/skills"/);
    assert.deepEqual(skillLinks(section), [
      "write-blog", "manage-project-docs", "correct-english-diary",
    ]);
  });

  await t.test("list cards present six questions in editorial order without covers", () => {
    const html = renderPath("/hub/skills");
    assert.match(html, /<nav\b.*?作品.*?Skills.*?文章.*?关于我.*?<\/nav>/s);
    assert.match(html, /<ul[^>]*class="flex flex-col [^"]*"/);
    assert.deepEqual(skillLinks(html), skills.map(([slug]) => slug));
    assert.equal(html.match(/？<\/p>/g)?.length, 6);
    assert.doesNotMatch(html, /<img\b|<time\b/);
  });

  await t.test("each detail has its own content, active tab and allowlisted event", () => {
    for (const [slug, title, background, solution] of skills) {
      const pathname = `/hub/skills/${slug}`;
      const html = renderPath(pathname);
      assert.match(html, /href="\/hub\/skills"[^>]*aria-current="location"/);
      assert.match(html, /<main\b.*?href="\/hub\/skills"[^>]*>.*?返回 Skills 列表/s);
      assert.ok(html.includes(`>${title}</h1>`), slug);
      assert.ok(html.includes(`zhangrh-${slug}`), slug);
      const sections = html.split(/<h2[^>]*>/);
      assert.equal(sections.length, 3, slug);
      assert.ok(sections[1].startsWith("背景</h2>") && sections[1].includes(background), slug);
      assert.ok(sections[2].startsWith("如何解决</h2>") && sections[2].includes(solution), slug);
      assert.doesNotMatch(html, /<time\b|下载/);
      for (const url of [pathname, `/skills/${slug}/`]) {
        const route = resolveRoute(url);
        assert.equal(
          resolveHubPageEvent(route),
          `skill_${slug.replaceAll("-", "_")}_page_load`,
        );
      }
    }
  });

  await t.test("each public Skill links to its own GitHub directory", () => {
    for (const [slug] of skills) {
      const html = renderPath(`/hub/skills/${slug}`);
      const url = `https://github.com/zhangrunhao/zhangrh-agent-skills/tree/main/skills/zhangrh-${slug}`;
      assert.ok(html.includes(`href="${url}"`), slug);
      assert.match(html, /在 GitHub 查看 Skill/);
    }
  });

  await t.test("unknown and malformed Skills show 404 without sending any event", () => {
    for (const slug of ["unknown", "constructor", "write-blog/more", "Write-Blog", "write_blog"]) {
      const url = `/hub/skills/${slug}`;
      assert.match(renderPath(url), /页面不存在/);
      assert.equal(resolveHubPageEvent(resolveRoute(url)), null);
    }
  });

  await t.test("renders inline code but does not interpret HTML in Skill paragraphs", async () => {
    const { SkillDetailPage } = await server.ssrLoadModule("/pages/skill-detail-page.tsx");
    const { skill } = resolveRoute("/skills/manage-project-docs");
    const html = renderToStaticMarkup(createElement(SkillDetailPage, {
      skill: { ...skill, background: "示例 `current` 与 <b>原文</b>" },
    }));
    assert.match(html, /示例 <code>current<\/code> 与 &lt;b&gt;原文&lt;\/b&gt;/);
  });

  await t.test("a source link is only shown when explicitly configured", async () => {
    const route = resolveRoute("/skills/write-blog");
    assert.equal(route.name, "skill-detail");
    const { SkillDetailPage } = await server.ssrLoadModule("/pages/skill-detail-page.tsx");
    const render = (sourceUrl) => renderToStaticMarkup(createElement(SkillDetailPage, {
      skill: { ...route.skill, sourceUrl },
    }));
    assert.doesNotMatch(render(undefined), /GitHub|github\.com/);
    const url = "https://github.com/example/site/tree/main/skills/write-blog";
    assert.ok(render(url).includes(`href="${url}"`));
    assert.match(render(url), /在 GitHub 查看 Skill/);
  });
});
