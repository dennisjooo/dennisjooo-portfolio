import type { ReactNode } from "react";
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
      <div className={cn("relative overflow-hidden bg-muted", frameClassName)}>
        {children}
      </div>
    </div>
  );
}
