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
import { ContactLoader } from "@/components/loader/ContactLoader";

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
          "grid place-items-center bg-muted text-muted-foreground",
        )}
      >
        <ContactLoader size="lg" />
      </div>
      <div
        className={cn(
          SHOT_SIDE_COLUMN_CLASS,
          "lg:max-h-(--shot-frame-h) lg:overflow-hidden",
        )}
      >
        <ShotCaptionSkeleton />
      </div>
    </article>
  );
}
