import { SkillCard } from "../components/skill-card.tsx";
import { SKILLS } from "../shared/skills.ts";

export const SkillsPage = () => (
  <section className="space-y-6 pb-14 pt-8">
    <div>
      <h1 className="text-[36px] font-semibold leading-[40px] tracking-normal text-[#171717]">
        Skills
      </h1>
      <p className="mt-3 text-balance text-base leading-7 text-[#525252]">
        我在开发、写作和学习中，给自己写的一些 AI Skills。
      </p>
    </div>
    <ul role="list" className="flex flex-col gap-4">
      {SKILLS.map((skill) => (
        <li key={skill.slug}>
          <SkillCard skill={skill} />
        </li>
      ))}
    </ul>
  </section>
);
