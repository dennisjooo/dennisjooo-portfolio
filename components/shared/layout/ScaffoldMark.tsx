import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ScaffoldMarkProps {
  className?: string;
}

export function ScaffoldMark({ className }: ScaffoldMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative block size-[9px] shrink-0 select-none",
        className,
      )}
    >
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-muted-foreground/65" />
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-muted-foreground/65" />
    </span>
  );
}

type CornerPosition = "tl" | "tr" | "bl" | "br";

const cornerBorderClasses: Record<CornerPosition, string> = {
  tl: "border-l border-t",
  tr: "border-r border-t",
  bl: "border-b border-l",
  br: "border-b border-r",
};

interface ViewfinderCornerProps {
  position: CornerPosition;
  size?: "sm" | "md";
  className?: string;
}

export function ViewfinderCorner({
  position,
  size = "sm",
  className,
}: ViewfinderCornerProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none block select-none border-foreground/50",
        cornerBorderClasses[position],
        size === "sm" ? "size-2.5" : "size-3.5 md:size-4",
        className,
      )}
    />
  );
}

export function TypeGuides({ className }: ScaffoldMarkProps) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-[44%] border-t border-dashed border-border/55",
          className,
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[16%] border-t border-border/45"
      />
    </>
  );
}

export function ViewfinderFrame({
  children,
  className,
  size = "sm",
}: {
  children: ReactNode;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className={cn("relative", className)}>
      <ViewfinderCorner
        position="tl"
        size={size}
        className="absolute -left-px -top-px z-10"
      />
      <ViewfinderCorner
        position="tr"
        size={size}
        className="absolute -right-px -top-px z-10"
      />
      <ViewfinderCorner
        position="bl"
        size={size}
        className="absolute -bottom-px -left-px z-10"
      />
      <ViewfinderCorner
        position="br"
        size={size}
        className="absolute -bottom-px -right-px z-10"
      />
      {children}
    </div>
  );
}

export function FocusReticle({ className }: ScaffoldMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative block size-6 select-none",
        className,
      )}
    >
      <span className="absolute inset-1 rounded-full border border-muted-foreground/45" />
      <span className="absolute left-1/2 top-0 h-1 w-px -translate-x-1/2 bg-muted-foreground/60" />
      <span className="absolute bottom-0 left-1/2 h-1 w-px -translate-x-1/2 bg-muted-foreground/60" />
      <span className="absolute left-0 top-1/2 h-px w-1 -translate-y-1/2 bg-muted-foreground/60" />
      <span className="absolute right-0 top-1/2 h-px w-1 -translate-y-1/2 bg-muted-foreground/60" />
      <span className="absolute left-1/2 top-1/2 size-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/70" />
    </span>
  );
}
