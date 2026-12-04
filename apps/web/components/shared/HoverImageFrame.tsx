import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { HoverGlow } from "@/components/shared/HoverGlow";
import { ViewfinderFrame } from "@/components/shared/layout/ScaffoldMark";

export type HoverImageFrameProps = {
  children: React.ReactNode;
  className?: string;
  frameClassName?: string;
  rounded?: "lg" | "xl" | "2xl";
} & Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "className">;

const roundedClasses = {
  lg: "rounded-sm",
  xl: "rounded-sm",
  "2xl": "rounded-sm",
} as const;

export const HoverImageFrame = forwardRef<HTMLDivElement, HoverImageFrameProps>(
  function HoverImageFrame(
    { children, className, frameClassName, rounded = "xl", ...frameProps },
    ref,
  ) {
    const roundedClass = roundedClasses[rounded];

    return (
      <div className={cn("group relative", className)}>
        <HoverGlow rounded={rounded} />
        <ViewfinderFrame>
          <div
            ref={ref}
            {...frameProps}
            className={cn(
              "relative overflow-hidden border border-border bg-muted",
              roundedClass,
              frameClassName,
            )}
          >
            {children}
          </div>
        </ViewfinderFrame>
      </div>
    );
  },
);

HoverImageFrame.displayName = "HoverImageFrame";
