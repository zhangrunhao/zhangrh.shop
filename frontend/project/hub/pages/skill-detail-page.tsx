import { ArrowIcon, ExternalIcon, GitHubIcon } from "../components/icons.tsx";
import { Link } from "../components/link.tsx";
import type { Skill } from "../shared/skills.ts";

const SkillParagraph = ({ text }: { text: string }) => (
  <p>
    {text.split(/`([^`]+)`/g).map((part, index) =>
      index % 2 === 1 ? <code key={index}>{part}</code> : part,
    )}
  </p>
);

export const SkillDetailPage = ({ skill }: { skill: Skill }) => (
  <section className="mx-auto max-w-[800px] pb-16 pt-8">
    <Link
      to="/skills"
      className="inline-flex min-h-8 items-center gap-1 text-sm font-medium text-[#525252] transition-colors hover:text-emerald-700"
    >
      <ArrowIcon className="size-3.5 rotate-180" />
      返回 Skills 列表
    </Link>
    <article className="mt-8">
      <header className="border-b border-[#e5e5e5] pb-8">
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-[#171717] md:text-[40px]">
          {skill.name}
        </h1>
        <p className="mt-4 break-words font-mono text-sm text-[#525252]">
          {skill.identifier}
        </p>
      </header>
      <div className="article-content mt-8">
        <h2>背景</h2>
        <SkillParagraph text={skill.background} />
        <h2>如何解决</h2>
        {skill.solution.map((paragraph) => (
          <SkillParagraph key={paragraph} text={paragraph} />
        ))}
      </div>
      {skill.sourceUrl ? (
        <Link
          to={skill.sourceUrl}
          className="mt-8 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d4d4d4] bg-white px-4 text-sm font-medium text-[#404040] transition-colors hover:border-emerald-700 hover:text-emerald-700"
        >
          <GitHubIcon />
          在 GitHub 查看 Skill
          <ExternalIcon />
        </Link>
      ) : null}
    </article>
  </section>
);
