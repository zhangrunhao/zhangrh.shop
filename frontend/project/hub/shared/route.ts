import { useEffect, useState } from "react";
import { normalizePath } from "../routing.ts";
import { SKILLS, type Skill } from "./skills.ts";

export type Route =
  | { name: "home" }
  | { name: "products" }
  | { name: "skills" }
  | { name: "skill-detail"; skill: Skill }
  | { name: "articles" }
  | { name: "article-detail"; articleId: string }
  | { name: "about" }
  | { name: "not-found" };

export const resolveRoute = (pathname: string): Route => {
  const path = normalizePath(pathname);

  if (path === "/") {
    return { name: "home" };
  }
  if (path === "/products") {
    return { name: "products" };
  }
  if (path === "/skills") {
    return { name: "skills" };
  }
  if (path.startsWith("/skills/")) {
    const skill = SKILLS.find((item) => path === `/skills/${item.slug}`);
    return skill ? { name: "skill-detail", skill } : { name: "not-found" };
  }
  if (path === "/articles") {
    return { name: "articles" };
  }
  if (path === "/about") {
    return { name: "about" };
  }

  const articleDetailMatch = path.match(/^\/articles\/(\d{6})$/);
  if (articleDetailMatch?.[1]) {
    return {
      name: "article-detail",
      articleId: articleDetailMatch[1],
    };
  }

  return { name: "not-found" };
};

export const usePathname = () => {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePop = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  return pathname;
};
