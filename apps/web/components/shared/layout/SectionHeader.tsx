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
  title: string;
  animated?: boolean;
  className?: string;
}

export function SectionHeader({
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
      className={cn("relative w-full", className)}
    >
      <m.h2
        variants={variants}
        className="font-serif text-3xl text-foreground md:text-4xl"
      >
        {title}
      </m.h2>
    </m.div>
  );
}
