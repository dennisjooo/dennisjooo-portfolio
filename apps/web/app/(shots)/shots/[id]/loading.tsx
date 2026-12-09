import { FALLBACK_FRAME } from "@/components/shots/image-frame";
import {
  SHOT_ARTICLE_CLASS,
  SHOT_PHOTO_BOX_CLASS,
  SHOT_SIDE_COLUMN_CLASS,
  shotFrameStyle,
} from "@/components/shots/shot-frame-classes";
import { ShotBackLink } from "@/components/shots/shot-back-link";
import { ShotCaptionSkeleton } from "@/components/shots/shot-caption-skeleton";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { cn } from "@/lib/utils";

export default function ShotLoading() {
  return (
    <article
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={SHOT_ARTICLE_CLASS}
      style={shotFrameStyle(FALLBACK_FRAME)}
    >
      <ShotBackLink />
      <p className="sr-only">{SHOT_COPY.loading}</p>
      <div
        className={cn(
          SHOT_PHOTO_BOX_CLASS,
          "animate-pulse bg-muted motion-reduce:animate-none",
        )}
      />
      <div className={cn(SHOT_SIDE_COLUMN_CLASS, "lg:min-h-0")}>
        <ShotCaptionSkeleton />
      </div>
    </article>
  );
}
