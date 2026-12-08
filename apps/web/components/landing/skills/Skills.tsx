"use client";

import React, { useState } from "react";
import { skillCategories } from "@/lib/content/skillContent";
import { SectionHeader } from "@/components/shared/layout/SectionHeader";
import { SectionShell } from "@/components/shared/layout/SectionShell";
import { AccordionPanel } from "@/components/shared/layout/AccordionPanel";
import { useAccordionAnchor } from "@/components/shared/layout/useAccordionAnchor";
import { cn } from "@/lib/utils";
import { getIconSlug } from "./utils";

function paddedCount(count: number) {
  return String(count).padStart(2, "0");
}

function CategoryLabel({ title, count }: { title: string; count: number }) {
  return (
    <>
      {title}
      <span
        aria-hidden="true"
        className="ml-2 align-super font-mono text-[0.45em] leading-none text-muted-foreground"
      >
        {paddedCount(count)}
      </span>
      <span className="sr-only">{`, ${count} skills`}</span>
    </>
  );
}

function SkillList({
  skills,
  animate = true,
}: {
  skills: string[];
  animate?: boolean;
}) {
  return (
    <ul className="grid grid-cols-1 content-start gap-x-8 md:grid-cols-2">
      {skills.map((skill, index) => {
        const slug = getIconSlug(skill);

        return (
          <li
            key={skill}
            style={{ animationDelay: `${index * 30}ms` }}
            className={cn(
              "group flex items-center gap-3 border-t border-border py-4 font-mono text-sm text-foreground transition-colors duration-200 hover:border-foreground/40 motion-reduce:animate-none md:py-5",
              animate && "animate-skill-row-in",
            )}
          >
            <span className="relative size-4 shrink-0">
              {slug && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://cdn.simpleicons.org/${slug}`}
                  alt=""
                  width={16}
                  height={16}
                  className="h-full w-full object-contain opacity-60 brightness-0 transition duration-200 group-hover:opacity-100 group-hover:brightness-100 dark:invert dark:group-hover:invert-0"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
            </span>
            {skill}
          </li>
        );
      })}
    </ul>
  );
}

const Skills: React.FC = () => {
  const [active, setActive] = useState(0);
  const desktopActive = active < 0 ? 0 : active;
  const desktopCategory = skillCategories[desktopActive];
  const keepAnchor = useAccordionAnchor();

  return (
    <SectionShell id="skills">
      <SectionHeader number="05." title="Skills & Stacks" />

      <ul className="mt-16 divide-y divide-border border-y border-border md:hidden">
        {skillCategories.map((category, i) => {
          const open = i === active;
          const panelId = `skills-panel-${i}`;

          return (
            <li key={category.title}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={(event) =>
                  keepAnchor(event.currentTarget, () =>
                    setActive(open ? -1 : i),
                  )
                }
                className={cn(
                  "w-full py-5 text-left font-serif text-3xl leading-tight tracking-tight transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) focus-visible:outline-solid",
                  open
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <CategoryLabel
                  title={category.title}
                  count={category.skills.length}
                />
              </button>
              <AccordionPanel open={open} id={panelId} innerClassName="pb-6">
                <SkillList skills={category.skills} animate={open} />
              </AccordionPanel>
            </li>
          );
        })}
      </ul>

      <div className="mt-16 hidden grid-cols-12 gap-6 md:grid">
        <ul className="col-span-5 flex flex-col gap-y-8 lg:gap-y-10">
          {skillCategories.map((category, i) => (
            <li key={category.title}>
              <button
                type="button"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                aria-current={i === desktopActive}
                className={cn(
                  "cursor-pointer text-left font-serif text-3xl leading-tight tracking-tight transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) focus-visible:outline-solid md:text-4xl lg:text-5xl",
                  i === desktopActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <CategoryLabel
                  title={category.title}
                  count={category.skills.length}
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="sticky top-24 col-span-7 self-start">
          <SkillList
            key={desktopCategory.title}
            skills={desktopCategory.skills}
          />
        </div>
      </div>
    </SectionShell>
  );
};

export default Skills;
