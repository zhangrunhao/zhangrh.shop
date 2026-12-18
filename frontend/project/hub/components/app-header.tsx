import { NAV_ITEMS } from "../shared/constants.ts";
import type { Route } from "../shared/route.ts";
import { NavIcon } from "./icons.tsx";
import { Link } from "./link.tsx";

export const AppHeader = ({ routeName }: { routeName: Route["name"] }) => (
  <header className="sticky top-0 z-30 border-b border-[#e5e5e5] bg-white/95 backdrop-blur-sm">
    <div className="mx-auto flex min-h-16 w-full max-w-[1280px] flex-wrap items-center justify-between px-3 md:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded px-1 py-1 text-neutral-900"
        ariaLabel="返回首页"
      >
        <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[#009966] text-sm font-bold text-white">
          Z
        </span>
        <span className="hidden text-sm font-medium tracking-normal min-[360px]:inline sm:text-lg">zhangrh.shop</span>
      </Link>

      <nav className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const currentSection =
            (routeName === "skill-detail" && item.routeName === "skills") ||
            (routeName === "article-detail" && item.routeName === "articles");
          const active = routeName === item.routeName || currentSection;
          return (
            <Link
              key={item.to}
              to={item.to}
              ariaCurrent={currentSection ? "location" : active ? "page" : undefined}
              className={`relative inline-flex h-10 items-center gap-0.5 whitespace-nowrap rounded-lg px-1.5 text-xs font-medium transition-colors sm:h-8 sm:gap-1 sm:px-3 sm:text-sm ${
                active
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-[#525252] hover:bg-white hover:text-neutral-900"
              }`}
            >
              <NavIcon icon={item.icon} active={active} />
              {item.label}
              {active ? (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-[#009966]" />
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  </header>
);
