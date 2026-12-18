import type { SKILL_PAGE_EVENTS } from "#common/hub-events.ts";
import { GITHUB_LINK } from "./constants.ts";

type SkillEntry = {
  slug: keyof typeof SKILL_PAGE_EVENTS;
  identifier: string;
  question: string;
  featured?: boolean;
  sourceUrl?: `https://github.com/${string}`;
};

const githubSkill = (identifier: string) => ({
  identifier,
  sourceUrl: `${GITHUB_LINK}/zhangrh-agent-skills/tree/main/skills/${identifier}` as const,
});

const entries: SkillEntry[] = [
  {
    slug: "write-blog",
    ...githubSkill("zhangrh-write-blog"),
    question: "怎么让 AI 写出来的文章依然像我自己写的？",
    featured: true,
  },
  {
    slug: "manage-project-docs",
    ...githubSkill("zhangrh-manage-project-docs"),
    question: "怎么让 Agent 分清已经实现的功能和还在讨论的方案？",
    featured: true,
  },
  {
    slug: "structure-resume",
    ...githubSkill("zhangrh-structure-resume"),
    question: "个人简介、工作经历和项目经历为什么总在重复？",
  },
  {
    slug: "write-resume-project",
    ...githubSkill("zhangrh-write-resume-project"),
    question: "一个项目做了几十个功能，哪些才值得写进简历？",
  },
  {
    slug: "correct-english-diary",
    ...githubSkill("zhangrh-correct-english-diary"),
    question: "怎么让 AI 帮我提高英语，而不是帮我写英语？",
    featured: true,
  },
  {
    slug: "prepare-video-transcript",
    ...githubSkill("zhangrh-prepare-video-transcript"),
    question: "怎么把视频字幕变成一份适合跟读的精读材料？",
  },
];

export type Skill = SkillEntry & {
  name: string;
  background: string;
  solution: string[];
};

const content = import.meta.glob<string>("../content/skills/*/index.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const SKILLS: Skill[] = entries.map((entry) => {
  const markdown = content[`../content/skills/${entry.slug}/index.md`];
  const [title, background, ...solution] = (markdown ?? "").trim().split(/\r?\n\s*\r?\n/);
  const name = /^# (.+)$/.exec(title)?.[1].trim();
  if (!name || !background || !solution.length) {
    throw new Error(`Missing Skill title, background or solution: ${entry.slug}`);
  }
  return { ...entry, name, background, solution };
});

export const FEATURED_SKILLS = SKILLS.filter((skill) => skill.featured);
