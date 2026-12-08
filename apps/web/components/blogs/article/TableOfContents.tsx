"use client";

import { useState } from "react";
import { m } from "@/components/motion";
import { Heading } from "@/lib/utils/markdownHelpers";
import { useActiveHeading } from "./useActiveHeading";
import { scrollToCentered } from "@/lib/utils/scrollHelpers";

interface TableOfContentsProps {
  headings: Heading[];
}

/** Collapsed, only top-level headings show, so a nested one lights up its parent. */
function visibleActiveId(activeId: string, headings: Heading[]): string {
  const minLevel = Math.min(...headings.map((h) => h.level));
  const activeIndex = headings.findIndex((h) => h.id === activeId);
  for (let i = activeIndex; i >= 0; i--) {
    if (headings[i].level === minLevel) return headings[i].id;
  }
  return activeId;
}

export default function TableOfContents({ headings }: TableOfContentsProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { activeId, isLocked, select } = useActiveHeading(headings);

  const minLevel = Math.min(...headings.map((h) => h.level));

  const displayActiveId =
    isLocked || isHovered ? activeId : visibleActiveId(activeId, headings);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    select(id);
    const element = document.getElementById(id);
    if (element) scrollToCentered(element);
  };

  if (headings.length === 0) return null;

  return (
    <div className="fixed inset-y-0 right-6 z-10 hidden items-center lg:flex">
      <m.nav
        initial={{ opacity: 0, x: 6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.32, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setIsHovered(false);
        }}
        className={`relative rounded-sm p-3 transition-colors duration-200 ${
          isHovered
            ? "w-[280px] border border-border bg-background"
            : "border border-transparent bg-transparent"
        }`}
      >
        <m.span
          className="absolute -top-8 left-0 pl-3 font-mono text-xs text-muted-foreground"
          style={{
            opacity: isHovered ? 1 : 0,
            transition: isHovered ? "opacity 0.1s ease 0.08s" : "none",
          }}
        >
          On this page
        </m.span>

        <ul className="relative">
          {headings.map((heading, index) => {
            const isActive = displayActiveId === heading.id;
            const indent = (heading.level - minLevel) * 12;
            const isVisible = isHovered || heading.level === minLevel;

            const firstVisibleIndex = isHovered
              ? 0
              : headings.findIndex((h) => h.level === minLevel);

            const isFirstVisible = index === firstVisibleIndex;

            return (
              <li
                key={heading.id}
                className="relative flex items-center transition-colors duration-200 ease-in-out"
                style={{
                  paddingLeft: `${indent}px`,
                  maxHeight: isVisible ? "40px" : "0px",
                  opacity: isVisible ? 1 : 0,
                  marginTop: isVisible && !isFirstVisible ? "10px" : "0px",
                  overflow: "hidden",
                }}
              >
                <a
                  href={`#${heading.id}`}
                  onClick={(e) => handleClick(e, heading.id)}
                  className="group flex items-center gap-3"
                >
                  <div
                    className={`h-px transition-colors duration-200 ease-in-out ${
                      isActive
                        ? "bg-accent"
                        : "bg-border/50 group-hover:bg-muted-foreground"
                    }`}
                    style={{
                      width: isActive ? "24px" : "12px",
                    }}
                  />

                  <span
                    className={`truncate font-serif text-sm transition-colors duration-200 ease-in-out ${
                      isActive
                        ? "font-medium text-accent"
                        : "text-muted-foreground group-hover:text-foreground"
                    }`}
                    style={{
                      width: isHovered ? "200px" : "0px",
                      opacity: isHovered ? 1 : 0,
                    }}
                  >
                    {heading.text}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </m.nav>
    </div>
  );
}
