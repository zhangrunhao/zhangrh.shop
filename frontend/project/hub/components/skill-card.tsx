import type { Skill } from "../shared/skills.ts";
import { ArrowIcon } from "./icons.tsx";
import { Link } from "./link.tsx";

export const SkillCard = ({
  skill,
  featured = false,
}: {
  skill: Skill;
  featured?: boolean;
}) => {
  const Heading = featured ? "h3" : "h2";
  return (
    <Link
      to={`/skills/${skill.slug}`}
      className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
    >
      <article className={`flex h-full flex-col rounded-lg border border-[#e5e5e5] bg-white p-5 transition-colors group-hover:border-[#009966] group-hover:bg-emerald-50/40 ${
        featured ? "gap-5" : "gap-3 sm:flex-row sm:items-center sm:gap-6"
      }`}>
        <hgroup className={`flex-1 ${featured ? "space-y-4" : "space-y-2"}`}>
          <Heading className="text-xl font-semibold leading-7 text-[#171717]">
            {skill.name}
          </Heading>
          <p className="text-balance text-sm leading-6 text-[#525252]">
            {skill.question}
          </p>
        </hgroup>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-emerald-700">
          查看详情
          <ArrowIcon />
        </span>
      </article>
    </Link>
  );
};
