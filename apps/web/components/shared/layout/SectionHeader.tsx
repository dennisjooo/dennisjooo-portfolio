"use client";

import { cn } from "@/lib/utils";
import {
  m,
  viewportSettings,
  headerStaggerContainer,
  fadeItem,
  useInViewReveal,
  useMotionSafe,
} from "@/components/motion";

interface SectionHeaderProps {
  number: string;
  title: string;
  animated?: boolean;
  className?: string;
}

export function SectionHeader({
  number,
  title,
  animated = true,
  className,
}: SectionHeaderProps) {
  const reveal = useInViewReveal(headerStaggerContainer);
  const fade = useMotionSafe(fadeItem);
  const variants = animated ? fade : undefined;

  return (
    <m.div
      {...(animated ? { ...reveal, viewport: viewportSettings.once } : {})}
      className={cn(
        "relative flex w-full items-baseline gap-4 border-b border-border pb-4",
        className,
      )}
    >
      <m.span
        variants={variants}
        className="font-mono text-sm text-muted-foreground"
      >
        {number}
      </m.span>
      <m.h2
        variants={variants}
        className="font-serif text-3xl text-foreground md:text-4xl"
      >
        {title}
      </m.h2>
    </m.div>
  );
}
