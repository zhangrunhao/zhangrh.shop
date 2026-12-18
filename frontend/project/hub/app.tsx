import { useEffect, useMemo } from "react";
import { AppFooter } from "./components/app-footer.tsx";
import { AppHeader } from "./components/app-header.tsx";
import { AboutPage } from "./pages/about-page.tsx";
import { ArticleDetailPage } from "./pages/article-detail-page.tsx";
import { ArticlesPage } from "./pages/articles-page.tsx";
import { HomePage } from "./pages/home-page.tsx";
import { NotFoundPage } from "./pages/not-found-page.tsx";
import { ProductsPage } from "./pages/products-page.tsx";
import { SkillDetailPage } from "./pages/skill-detail-page.tsx";
import { SkillsPage } from "./pages/skills-page.tsx";
import { ARTICLES } from "./shared/articles.ts";
import { resolveHubPageEvent, trackHubEvent } from "./shared/tracking.ts";
import { resolveRoute, usePathname } from "./shared/route.ts";

export const App = () => {
  const pathname = usePathname();
  const route = useMemo(() => resolveRoute(pathname), [pathname]);

  useEffect(() => {
    if (route.name === "skill-detail") {
      document.title = `${route.skill.name} - Skills`;
      return;
    }
    if (route.name === "article-detail") {
      const article = ARTICLES.find((item) => item.id === route.articleId);
      document.title = article ? `${article.name} - 文章` : "文章不存在";
      return;
    }

    const titleMap = {
      home: "张润昊 - 前端开发者",
      products: "作品 - zhangrh.shop",
      skills: "Skills - zhangrh.shop",
      articles: "文章 - zhangrh.shop",
      about: "关于我 - zhangrh.shop",
      "not-found": "404 - zhangrh.shop",
    } as const;
    document.title = titleMap[route.name];
  }, [route]);

  useEffect(() => {
    const event = resolveHubPageEvent(route);
    if (event) {
      trackHubEvent(event);
    }
  }, [route]);

  return (
    <div className="min-h-screen bg-[#fafafa] font-[Inter,Noto_Sans_SC,PingFang_SC,Microsoft_YaHei,sans-serif] text-[#171717]">
      <AppHeader routeName={route.name} />
      <main className="mx-auto w-full max-w-[1280px] px-4 md:px-8">
        {route.name === "home" ? <HomePage /> : null}
        {route.name === "products" ? <ProductsPage /> : null}
        {route.name === "skills" ? <SkillsPage /> : null}
        {route.name === "skill-detail" ? (
          <SkillDetailPage skill={route.skill} />
        ) : null}
        {route.name === "articles" ? <ArticlesPage /> : null}
        {route.name === "article-detail" ? (
          <ArticleDetailPage articleId={route.articleId} />
        ) : null}
        {route.name === "about" ? <AboutPage /> : null}
        {route.name === "not-found" ? <NotFoundPage /> : null}
      </main>
      <AppFooter />
    </div>
  );
};
