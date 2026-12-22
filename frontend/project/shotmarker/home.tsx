import { useState } from "react";
import {
  APP_STORE_URL,
  DEFAULT_CLIP_SECONDS,
  HOME_PATH,
  HOW_TO_PATH,
  PRIVACY_PATH,
  SUPPORT_PATH,
  ZHANGRH_SHOP_URL,
  homePage,
} from "./content";
import devices from "./assets/home/devices.webp";
import layup from "./assets/home/clip-1.webp";
import nightShot from "./assets/home/clip-2.webp";
import jumpShot from "./assets/home/clip-3.webp";
import "./home.css";

const { before, after } = DEFAULT_CLIP_SECONDS;
const clips = [
  { image: layup, label: "上篮" },
  { image: nightShot, label: "夜场投篮" },
  { image: jumpShot, label: "迎着蓝天出手" },
];

const ClipExample = () => {
  const [kept, setKept] = useState(() => clips.map(() => true));
  const count = kept.filter(Boolean).length;
  const toggleClip = (index: number) => {
    setKept((current) => current.map((value, i) => i === index ? !value : value));
  };

  return (
    <figure className="clip-example">
      <figcaption>
        <strong>集锦示例</strong>
        <output>已选 {count} 段 · {count * (before + after)} 秒</output>
      </figcaption>
      <div className="clip-options">
        {clips.map(({ image, label }, index) => (
          <button
            type="button"
            key={image}
            aria-pressed={kept[index]}
            aria-label={`保留片段 0${index + 1}：${label}`}
            onClick={() => toggleClip(index)}
          >
            <img src={image} width="192" height="240" alt="" loading="lazy" />
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m6 12 4 4 8-8" />
            </svg>
            <span>0{index + 1}</span>
          </button>
        ))}
      </div>
      <p>点选画面，试试保留或排除片段。</p>
    </figure>
  );
};

export const HomePage = () => (
  <>
    <main id="main-content" className="home-page">
      <section className="home-hero">
        <div className="home-wrap">
          <div className="home-copy">
            <p className="home-kicker">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
                <circle cx="12" cy="12" r="10.5" fill="#ff9241" />
                <path d="M3 17 21 7M7 3l10 18M2 10Q11 9 14 2M10 22q3-7 12-8" fill="none" stroke="#773408" strokeWidth="1.4" />
              </svg>
              篮球训练集锦
            </p>
            <h1>想看<span>那一球</span>，<br />不用翻整场。</h1>
            <p className="home-summary">{homePage.description}</p>
            <div className="home-actions">
              <a className="home-guide" href={HOW_TO_PATH}>
                查看使用说明
                <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
              </a>
              <a href={APP_STORE_URL}>
                美区 App Store
                <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M5 19 19 5M6 5h13v13" /></svg>
              </a>
            </div>
          </div>
          <img
            className="home-devices"
            src={devices}
            width="1152"
            height="1044"
            fetchPriority="high"
            alt="ShotMarker 示意：Apple Watch 记录的投篮时刻，对应到 iPhone 录像里的集锦片段"
          />
        </div>
      </section>

      <section className="home-wrap home-example">
        <div>
          <h2>等球进了再打点，<br />也来得及。</h2>
          <p>ShotMarker 默认保留打点<strong>前 {before} 秒</strong>和<strong>后 {after} 秒</strong>的画面。回看时，接球、起跳和出手都在同一段里。</p>
          <p>想复盘脚步，就把开头再往前挪。只想分享最漂亮的那记三分，就把其他片段去掉。</p>
        </div>
        <ClipExample />
      </section>

      <div className="home-wrap home-details">
        <section>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M10 8l6 4-6 4z" /></svg>
          <h2>给好球编个号</h2>
          <p>给片段加上序号，把集锦保存到相册。和队友聊起「第 3 球」，大家都知道看哪段。</p>
        </section>
        <section>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2.5 7.2M3 5v6h6m3-4v5l3.5 2" /></svg>
          <h2>下次打开，接着剪</h2>
          <p>重新打开保存的任务，就能继续调整片段。上一版成片会一直保留，直到新集锦生成成功。</p>
        </section>
        <section>
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 4v3" /></svg>
          <h2>视频在本机处理</h2>
          <p>无需登录。ShotMarker 只读取你选的视频，不会把视频或训练记录上传到开发者服务器。</p>
        </section>
      </div>

      <aside className="home-wrap home-upgrade">
        <strong>从 1.3 之前的版本升级？</strong>
        首次启动会清理旧的 App 本地数据，不提供自动迁移。请先将要保留的成片保存到系统相册。
      </aside>
    </main>
    <footer className="home-footer">
      <div className="home-wrap">
        <a href={HOME_PATH}>ShotMarker</a>
        <a href={HOW_TO_PATH}>使用说明</a>
        <a href={SUPPORT_PATH}>支持</a>
        <a href={PRIVACY_PATH}>隐私政策</a>
        <a href={ZHANGRH_SHOP_URL}>zhangrh.shop</a>
      </div>
    </footer>
  </>
);
