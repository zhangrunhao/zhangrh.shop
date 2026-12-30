import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { homePage, howToPage } from "./content.ts";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const configFile = path.join(currentDir, "vite.config.ts");

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("default HTML metadata describes the product, not the guide", async () => {
  const html = await readFile(new URL("./index.html", import.meta.url), "utf8");

  assert.notEqual(homePage.title, howToPage.title);
  assert.notEqual(homePage.description, howToPage.description);
  assert.ok(html.includes(`<title>${homePage.title}</title>`));
  assert.match(html, new RegExp(`name="description"\\s+content="${escapeRegExp(homePage.description)}"`));
});

test("ShotMarker renders a separate product introduction and how-to page", async () => {
  const cacheDir = await mkdtemp(
    path.join(os.tmpdir(), "shotmarker-how-to-render-test-"),
  );
  let server;

  try {
    server = await createServer({
      appType: "custom",
      cacheDir,
      configFile,
      logLevel: "silent",
      optimizeDeps: {
        noDiscovery: true,
        include: [],
      },
      server: {
        middlewareMode: true,
        ws: false,
      },
    });

    const { Site } = await server.ssrLoadModule("/app.tsx");
    const { HOW_TO_RELATED_LINKS } = await server.ssrLoadModule("/content.ts");
    const render = (pathname) => renderToStaticMarkup(createElement(Site, { pathname }));
    const home = render("/shotmarker/");

    assert.match(home, /aria-current="page">项目介绍/);
    assert.match(home, /href="\/shotmarker\/how-to">查看使用说明/);
    assert.match(home.replace(/<\/?span>/g, ""), /<h1>ShotMarker<\/h1>/);
    assert.match(home, /Apple Watch 标记投篮时间.*iPhone 上选好录像.*按标记时间截取片段/);
    assert.match(home, /集锦示例/);
    assert.match(home, /已选 3 段 · 39 秒/);
    assert.match(home, /从 1\.3 之前的版本升级.*升级前.*保存到系统相册.*清理旧的 App 本地数据，不提供自动迁移/);
    assert.doesNotMatch(home, /how-to-step|只记住这三步|iphone-highlight-ready/);

    assert.deepEqual(HOW_TO_RELATED_LINKS, [
      {
        title: "ShotMarker Support",
        description: "获取使用帮助、反馈问题。",
        href: "/shotmarker/support",
      },
      {
        title: "Privacy Policy",
        description: "查看 ShotMarker 隐私政策。",
        href: "/shotmarker/privacy",
      },
      {
        title: "zhangrh.shop",
        description: "返回 zhangrh.shop 作品主页。",
        href: "https://zhangrh.shop/hub/",
      },
    ]);

    const html = render("/shotmarker/how-to");

    assert.match(html, /aria-current="page">使用说明/);
    assert.match(html, /href="\/shotmarker\/">项目介绍/);
    assert.doesNotMatch(html, /集锦示例|home-hero/);
    assert.match(html, /<h2 id="how-to-related-links-title">相关链接<\/h2>/);
    assert.match(html, /升级到 1.3 前，请先保存需要保留的成片/);
    assert.match(html, /不提供自动迁移/);
    assert.match(html, /具体可用版本以 App Store 为准/);
    assert.match(html, /配图为旧版基础操作示意/);

    const stepArticles = html.match(
      /<article class="how-to-step">[\s\S]*?<\/article>/g,
    );
    assert.equal(stepArticles?.length, 3);
    const thirdStep = stepArticles[2];
    assert.match(thirdStep, /<div class="how-to-visual trio">/);
    assert.equal(thirdStep.match(/<img\b/g)?.length, 3);
    assert.match(thirdStep, /iphone-highlight-ready\.png/);
    assert.match(thirdStep, /iphone-highlight-generate\.png/);
    assert.match(
      thirdStep,
      /<img[^>]*src="[^"]*iphone-highlight-job-completed\.png"[^>]*alt="iPhone 首页的集锦任务，显示已完成状态和播放、保存、删除入口"[^>]*>/,
    );

    for (const link of HOW_TO_RELATED_LINKS) {
      const anchor = html.match(
        new RegExp(
          `<a class="how-to-related-link" href="${escapeRegExp(link.href)}"[^>]*>[\\s\\S]*?<\\/a>`,
        ),
      )?.[0];

      assert.ok(anchor);
      assert.ok(anchor.includes(link.title));
      assert.ok(anchor.includes(link.description));
      assert.doesNotMatch(anchor, /\starget=/);
    }
  } finally {
    try {
      await server?.close();
    } finally {
      await rm(cacheDir, { force: true, recursive: true });
      await assert.rejects(
        access(cacheDir),
        (error) => error?.code === "ENOENT",
      );
    }
  }
});
