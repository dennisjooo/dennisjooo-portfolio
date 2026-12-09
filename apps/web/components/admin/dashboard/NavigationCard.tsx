"use client";

import Link from "next/link";
import { m } from "@/components/motion";
import { SkeletonText } from "@/components/shared/SkeletonBlock";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { dashboardItemVariants as itemVariants } from "@/components/motion/variants";

interface NavigationCardProps {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  stat?: string;
  className?: string;
}

export function NavigationCard({
  title,
  description,
  href,
  icon: Icon,
  stat,
  className,
}: NavigationCardProps) {
  return (
    <m.div variants={itemVariants} className={className}>
      <Link href={href} className="group relative block h-full">
        <div className="relative flex h-full flex-col rounded-lg border border-border bg-card p-3 transition-colors duration-300 hover:border-accent/40 md:p-6">
          <div className="mb-3 flex items-start justify-between md:mb-4">
            <Icon className="h-5 w-5 text-muted-foreground transition-colors duration-300 group-hover:text-accent" />
            <ArrowRightIcon className="mt-0.5 h-4 w-4 text-muted-foreground transition-colors group-hover:translate-x-1 group-hover:text-accent" />
          </div>

          <h2 className="mb-1.5 font-serif text-sm font-medium transition-colors duration-300 group-hover:text-accent md:text-xl">
            {title}
          </h2>

          <p className="hidden flex-1 text-sm leading-relaxed text-muted-foreground md:block">
            {description}
          </p>

          <div className="mt-auto border-t border-border/50 pt-2 md:mt-4 md:pt-4">
            {stat === undefined ? (
              <SkeletonText className="font-mono text-xs" widths={["w-16"]} />
            ) : (
              <span className="content-in font-mono text-xs text-muted-foreground">
                {stat}
              </span>
            )}
          </div>
        </div>
      </Link>
    </m.div>
  );
}
