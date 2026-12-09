import {
  SHOT_CAPTION_SCRIM_CLASS,
  SHOT_CAPTION_SHEET_CLASS,
} from "@/components/shots/shot-frame-classes";
import { SkeletonBlock, SkeletonText } from "@/components/shared/SkeletonBlock";
import { cn } from "@/lib/utils";

export function ShotCaptionSkeleton() {
  return (
    <div
      className={cn(SHOT_CAPTION_SHEET_CLASS, "lg:mt-0 lg:contents lg:min-h-0")}
    >
      <div className={SHOT_CAPTION_SCRIM_CLASS}>
        <div className="flex items-start justify-between gap-4 bg-background lg:contents">
          <div className="min-w-0 lg:row-start-1">
            <SkeletonText
              className="font-serif text-xl leading-tight"
              widths={["w-44"]}
            />
            <SkeletonText
              className="font-mono text-xs"
              widths={["w-40", "w-28", "w-32"]}
            />
          </div>
          <div className="flex shrink-0 gap-2 lg:row-start-3 lg:justify-self-end lg:pt-4">
            <SkeletonBlock className="size-8" />
            <SkeletonBlock className="size-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
