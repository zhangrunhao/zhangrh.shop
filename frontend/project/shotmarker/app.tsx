import { useEffect, useState } from "react";
import {
  APP_NAME,
  CONTACT_EMAIL,
  DEVELOPER,
  HOME_PATH,
  homePage,
  HOW_TO_PATH,
  HOW_TO_RELATED_LINKS,
  howToPage,
  LAST_UPDATED,
  PRIVACY_PATH,
  privacyPage,
  SUPPORT_PATH,
  supportPage,
  VERSION_NOTICE,
  type ContentBlock,
  type ShotMarkerPage,
} from "./content";
import { HomePage } from "./home";
import { resolveRoute, withBase, type Route } from "./shared/route";
import appIcon from "./assets/home/icon.png";
import appleWatchImage from "./assets/how-to/apple-watch-49mm.jpg";
import highlightGenerateImage from "./assets/how-to/iphone-highlight-generate.png";
import completedHighlightJobImage from "./assets/how-to/iphone-highlight-job-completed.png";
import highlightReadyImage from "./assets/how-to/iphone-highlight-ready.png";
import trainingRecordsImage from "./assets/how-to/iphone-training-records.png";

const usePathname = () => {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePop = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", handlePop);
    return () => window.removeEventListener("popstate", handlePop);
  }, []);

  return pathname;
};

const siteLinks = [
  { name: "home", href: HOME_PATH, label: "项目介绍" },
  { name: "how-to", href: HOW_TO_PATH, label: "使用说明" },
  { name: "support", href: SUPPORT_PATH, label: "支持" },
  { name: "privacy", href: PRIVACY_PATH, label: "隐私政策" },
] as const;

const SiteHeader = ({ current }: { current: Route["name"] }) => (
  <header className="site-header">
    <a className="skip-link" href="#main-content">跳到正文</a>
    <a className="site-brand" href={HOME_PATH}>
      <img src={appIcon} width="36" height="36" alt="" />
      {APP_NAME}
    </a>
    <nav aria-label={APP_NAME}>
      {siteLinks.map(({ name, href, label }) => (
        <a key={name} href={href} aria-current={current === name ? "page" : undefined}>
          {label}
        </a>
      ))}
    </nav>
    <span className="sr-only" lang="en">Support contact: {CONTACT_EMAIL}</span>
  </header>
);

const EmailLink = ({ email }: { email: string }) => (
  <a href={`mailto:${email}`}>{email}</a>
);

const Block = ({ block }: { block: ContentBlock }) => {
  if (block.kind === "heading") {
    return <h3>{block.text}</h3>;
  }

  if (block.kind === "list") {
    return (
      <ul>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }

  if (block.kind === "email") {
    return (
      <p className={block.className}>
        {block.prefix}
        <EmailLink email={block.email} />
        {block.suffix}
      </p>
    );
  }

  if (block.kind === "internalLink") {
    return (
      <p className={block.className}>
        {block.prefix}
        <a href={block.href}>{block.label}</a>
        {block.suffix}
      </p>
    );
  }

  return <p className={block.className}>{block.text}</p>;
};

const ContentPage = ({ page }: { page: ShotMarkerPage }) => (
  <main id="main-content" className="document-page">
    <header>
      <h1>{page.title}</h1>
      {page.muted ? <p className="muted">{page.muted}</p> : null}
      {page.summary ? <p className="summary">{page.summary}</p> : null}
      {page.summaryZh ? <p className="language-block">{page.summaryZh}</p> : null}
    </header>

    {page.sections.map((section) => (
      <section key={section.id} aria-labelledby={section.id}>
        <h2 id={section.id}>{section.title}</h2>
        {section.blocks.map((block, index) => (
          <Block key={`${section.id}-${index}`} block={block} />
        ))}
      </section>
    ))}

    <footer>
      <p>Last updated: {LAST_UPDATED}</p>
      <p>Developer: {DEVELOPER}</p>
    </footer>
  </main>
);

const HOW_TO_STEPS = howToPage.sections.slice(0, 3);
const HOW_TO_TIPS = howToPage.sections.find((section) => section.id === "tips");
const HOW_TO_UPGRADE = howToPage.sections.find((section) => section.id === "upgrade");

const stepVisuals = [
  {
    className: "how-to-visual single watch-shot",
    images: [{ src: appleWatchImage, alt: "Apple Watch 上的 ShotMarker 训练按钮" }],
  },
  {
    className: "how-to-visual single phone-shot",
    images: [{ src: trainingRecordsImage, alt: "iPhone 上的 ShotMarker 训练记录列表" }],
  },
  {
    className: "how-to-visual trio",
    images: [
      { src: highlightReadyImage, alt: "iPhone 上已选择视频并显示可剪辑打点" },
      { src: highlightGenerateImage, alt: "iPhone 上点击生成集锦的页面" },
      {
        src: completedHighlightJobImage,
        alt: "iPhone 首页的集锦任务，显示已完成状态和播放、保存、删除入口",
      },
    ],
  },
] as const;

export const HowToPage = () => (
  <main id="main-content" className="how-to-page">
    <section className="how-to-hero" aria-labelledby="how-to-title">
      <div className="how-to-hero-inner">
        <div className="how-to-copy">
          {howToPage.muted ? <p className="how-to-eyebrow">{howToPage.muted}</p> : null}
          <h1 id="how-to-title">使用说明</h1>
          {howToPage.summary ? <p>{howToPage.summary}</p> : null}
          <div className="how-to-flow" aria-label="使用流程">
            {HOW_TO_STEPS.map((step) => (
              <span key={step.id}>{step.title.replace(/^用 |^打开 |^选择 /, "")}</span>
            ))}
          </div>
          <p className="how-to-version-note">{VERSION_NOTICE}</p>
        </div>

        <div className="how-to-device-stage" aria-label="ShotMarker 产品截图">
          <img className="how-to-phone back" src={trainingRecordsImage} alt="iPhone 训练记录列表" />
          <img className="how-to-phone front" src={highlightReadyImage} alt="iPhone 集锦生成页面" />
          <img className="how-to-watch" src={appleWatchImage} alt="Apple Watch 训练打点页面" />
        </div>
      </div>
      <p className="how-to-image-note">配图为旧版基础操作示意；1.3 的新增功能与操作步骤见下文。</p>
    </section>

    {HOW_TO_UPGRADE ? (
      <section className="how-to-upgrade" aria-labelledby="how-to-upgrade-title">
        <h2 id="how-to-upgrade-title">{HOW_TO_UPGRADE.title}</h2>
        {HOW_TO_UPGRADE.blocks.map((block, index) => <Block key={index} block={block} />)}
      </section>
    ) : null}

    <section className="how-to-steps" aria-labelledby="how-to-steps-title">
      <div className="how-to-section-title">
        <h2 id="how-to-steps-title">只记住这三步</h2>
        {howToPage.summaryZh ? <p>{howToPage.summaryZh}</p> : null}
      </div>

      {HOW_TO_STEPS.map((step, index) => (
        <article className="how-to-step" key={step.id}>
          <div className="how-to-step-copy">
            <span className="how-to-step-number">{index + 1}</span>
            <h3>{step.title}</h3>
            {step.blocks.map((block, blockIndex) =>
              block.kind === "paragraph" ? <p key={blockIndex}>{block.text}</p> : null,
            )}
          </div>
          <div className={stepVisuals[index].className}>
            {stepVisuals[index].images.map((image) => (
              <img key={image.src} src={image.src} alt={image.alt} />
            ))}
          </div>
        </article>
      ))}
    </section>

    {HOW_TO_TIPS ? (
      <section className="how-to-tips" aria-labelledby="how-to-tips-title">
        <div className="how-to-section-title compact">
          <h2 id="how-to-tips-title">{HOW_TO_TIPS.title}</h2>
        </div>
        <div className="how-to-tip-grid">
          {HOW_TO_TIPS.blocks.flatMap((block) =>
            block.kind === "list"
              ? block.items.map((item) => (
                  <div className="how-to-tip" key={item}>
                    <span>{item}</span>
                  </div>
                ))
              : [],
          )}
        </div>
      </section>
    ) : null}

    <section
      className="how-to-related-links"
      aria-labelledby="how-to-related-links-title"
    >
      <div className="how-to-section-title compact">
        <h2 id="how-to-related-links-title">相关链接</h2>
      </div>
      <div className="how-to-related-link-grid">
        {HOW_TO_RELATED_LINKS.map((link) => (
          <a className="how-to-related-link" href={link.href} key={link.href}>
            <h3>{link.title}</h3>
            <p>{link.description}</p>
            <span aria-hidden="true">→</span>
          </a>
        ))}
      </div>
    </section>
  </main>
);

const NotFoundPage = () => (
  <main id="main-content" className="document-page">
    <section>
      <h1>Page not found</h1>
      <p>The requested {APP_NAME} page does not exist.</p>
      <p>
        <a href={withBase("/support")}>Go to support</a>
      </p>
    </section>
  </main>
);

const metadata = {
  home: homePage,
  "how-to": howToPage,
  support: supportPage,
  privacy: privacyPage,
  "not-found": { title: `${APP_NAME} - Page Not Found`, description: supportPage.description },
};

export const Site = ({ pathname }: { pathname: string }) => {
  const route = resolveRoute(pathname);

  useEffect(() => {
    const { title, description } = metadata[route.name];
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
  }, [route.name]);

  return (
    <>
      <SiteHeader current={route.name} />
      {route.name === "home" ? <HomePage /> : null}
      {route.name === "support" ? <ContentPage page={supportPage} /> : null}
      {route.name === "privacy" ? <ContentPage page={privacyPage} /> : null}
      {route.name === "how-to" ? <HowToPage /> : null}
      {route.name === "not-found" ? <NotFoundPage /> : null}
    </>
  );
};

export const App = () => <Site pathname={usePathname()} />;
