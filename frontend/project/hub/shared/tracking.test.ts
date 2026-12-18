import assert from "node:assert/strict";
import test from "node:test";

import { HUB_EVENTS, resolveHubPageEvent } from "./tracking.ts";

test("Hub exposes only approved page events, including one per Skill", () => {
  assert.deepEqual(HUB_EVENTS, [
    "home_page_load",
    "products_page_load",
    "skills_page_load",
    "skill_write_blog_page_load",
    "skill_manage_project_docs_page_load",
    "skill_structure_resume_page_load",
    "skill_write_resume_project_page_load",
    "skill_correct_english_diary_page_load",
    "skill_prepare_video_transcript_page_load",
    "articles_page_load",
    "article_detail_page_load",
    "about_page_load",
  ]);
});

test("Hub maps ordinary routes while deferring article details and ignoring 404", () => {
  assert.equal(resolveHubPageEvent({ name: "home" }), "home_page_load");
  assert.equal(
    resolveHubPageEvent({ name: "products" }),
    "products_page_load",
  );
  assert.equal(resolveHubPageEvent({ name: "skills" }), "skills_page_load");
  assert.equal(
    resolveHubPageEvent({ name: "articles" }),
    "articles_page_load",
  );
  assert.equal(resolveHubPageEvent({ name: "about" }), "about_page_load");
  assert.equal(
    resolveHubPageEvent({ name: "article-detail", articleId: "100002" }),
    null,
  );
  assert.equal(resolveHubPageEvent({ name: "not-found" }), null);
});
