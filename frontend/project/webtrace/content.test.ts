import test from "node:test";
import assert from "node:assert/strict";
import {
  APP_NAME,
  CONTACT_EMAIL,
  EFFECTIVE_DATE,
  HOME_PATH,
  LAST_UPDATED,
  PRIVACY_PATH,
  SUPPORT_PATH,
  SUPPORT_LAST_UPDATED,
  homeContent,
  privacyPage,
  supportPage,
} from "./content";

const allText = JSON.stringify({ homeContent, supportPage, privacyPage });

test("WebTrace publishes stable brand, contact, route, and date constants", () => {
  assert.equal(APP_NAME, "WebTrace");
  assert.equal(CONTACT_EMAIL, "zhangrhweb@gmail.com");
  assert.equal(HOME_PATH, "/webtrace/");
  assert.equal(SUPPORT_PATH, "/webtrace/support");
  assert.equal(PRIVACY_PATH, "/webtrace/privacy");
  assert.equal(EFFECTIVE_DATE, "September 3, 2026");
  assert.equal(LAST_UPDATED, "2026-12-22");
  assert.equal(SUPPORT_LAST_UPDATED, "2026-12-22");
});

test("WebTrace content matches the implemented local data boundary", () => {
  for (const phrase of [
    "网站名称和可注册主域名",
    "打开时间、结束时间和有效观看时长",
    "chrome.storage.local",
    "chrome.storage.session",
    "IndexedDB",
    "不保存完整 URL、路径、查询参数、网页标题、网页内容、输入内容或 Cookie",
    "不上传、不出售、不用于广告，也不与第三方共享",
    "默认长期保留",
    "删除历史会保留网站配置并继续统计",
    "Chrome Web Store User Data Policy",
    "Limited Use",
  ]) {
    assert.match(allText, new RegExp(phrase));
  }
});

test("WebTrace privacy policy states the same material facts in English", () => {
  for (const phrase of [
    "website name and registrable domain",
    "opening time, ending time, active viewing intervals, and duration",
    "stored only in the current Chrome profile on your device",
    "retained indefinitely by default",
    "permanently delete visit history for one configured website",
    "does not upload, sell, use for advertising, or share",
    "Limited Use requirements",
  ]) {
    assert.match(allText, new RegExp(phrase, "i"));
  }
});

test("the timer disclosure covers scope, position storage and deletion in both languages", () => {
  const policy = JSON.stringify(privacyPage);
  for (const phrase of [
    "仅适用于包含此功能的版本", "临时使用指针坐标", "不保存拖动轨迹", "不删除位置",
    "saved timer positions", "does not save the drag path", "does not delete its position preference",
  ]) assert.ok(policy.includes(phrase), phrase);
  assert.doesNotMatch(policy, /不读取页面 DOM|不读取 DOM|does not read the page DOM/);
  assert.match(policy, /Starting with version 1\.3\.0.*same visit records as the analysis page/);
  assert.match(policy, /从 1\.3\.0 起，浮窗还使用与分析页相同的访问记录，显示该网站今天的打开次数/);
  assert.doesNotMatch(allText, /1\.3\.0 已上架/);
});

test("WebTrace content explains real behavior without inventing unavailable features", () => {
  assert.match(allText, /离开并重新进入/);
  assert.match(allText, /设备未锁屏/);
  assert.match(allText, /鼠标长按网站/);
  assert.match(allText, /最近 14 天/);
  assert.match(allText, new RegExp(CONTACT_EMAIL));
  assert.match(allText, /已上架/);
  assert.doesNotMatch(allText, /云同步/);
  assert.doesNotMatch(allText, /限制使用时长/);
});
