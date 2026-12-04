import type { ReactNode } from "react";
import { ViewfinderFrame } from "@/components/shared/layout/ScaffoldMark";
import { cn } from "@/lib/utils";

export function ImageFrame({
  children,
  className,
  frameClassName,
}: {
  children: ReactNode;
  className?: string;
  frameClassName?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <ViewfinderFrame>
        <div
          className={cn(
            "relative overflow-hidden rounded-sm border border-border bg-muted",
            frameClassName,
          )}
        >
          {children}
        </div>
      </ViewfinderFrame>
    </div>
  );
}
