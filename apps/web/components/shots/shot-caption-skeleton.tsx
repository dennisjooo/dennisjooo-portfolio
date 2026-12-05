import {
  SHOT_CAPTION_SCRIM_CLASS,
  SHOT_CAPTION_SHEET_CLASS,
} from "@/components/shots/shot-frame-classes";
import { cn } from "@/lib/utils";

export function ShotCaptionSkeleton() {
  return (
    <div
      className={cn(SHOT_CAPTION_SHEET_CLASS, "lg:mt-0 lg:contents lg:min-h-0")}
    >
      <div className={SHOT_CAPTION_SCRIM_CLASS}>
        <div className="flex justify-between gap-4 bg-background lg:contents">
          <div className="flex flex-col lg:row-start-1">
            <div className="h-6 w-44 animate-pulse bg-muted motion-reduce:animate-none" />
            {["w-40", "w-28", "w-32"].map((width) => (
              <div key={width} className="flex h-4 items-center">
                <div
                  className={cn(
                    "h-3 animate-pulse bg-muted motion-reduce:animate-none",
                    width,
                  )}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-2 lg:row-start-3 lg:justify-self-end lg:pt-4">
            <div className="size-8 animate-pulse rounded-none bg-muted motion-reduce:animate-none" />
            <div className="size-8 animate-pulse rounded-none bg-muted motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}
