export const SKILL_PAGE_EVENTS = {
  "write-blog": "skill_write_blog_page_load",
  "manage-project-docs": "skill_manage_project_docs_page_load",
  "structure-resume": "skill_structure_resume_page_load",
  "write-resume-project": "skill_write_resume_project_page_load",
  "correct-english-diary": "skill_correct_english_diary_page_load",
  "prepare-video-transcript": "skill_prepare_video_transcript_page_load",
} as const;

export const HUB_EVENTS = [
  "home_page_load",
  "products_page_load",
  "skills_page_load",
  ...Object.values(SKILL_PAGE_EVENTS),
  "articles_page_load",
  "article_detail_page_load",
  "about_page_load",
] as const;
