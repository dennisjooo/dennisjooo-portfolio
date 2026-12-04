import { SHOT_ARTICLE_CLASS } from "@/components/shots/shot-frame-classes";
import { ShotBackLink } from "@/components/shots/shot-back-link";
import { ShotCaptionSkeleton } from "@/components/shots/shot-caption-skeleton";
import { SHOT_COPY } from "@/components/shots/shot-copy";

export default function ShotLoading() {
  return (
    <>
      <ShotBackLink />
      <article
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={SHOT_ARTICLE_CLASS}
      >
        <p className="sr-only">{SHOT_COPY.loading}</p>
        <div className="w-full animate-pulse bg-muted motion-reduce:animate-none max-lg:h-(--shot-frame-h) max-lg:min-h-48 lg:h-(--shot-frame-h) lg:min-h-64 lg:max-w-[calc(100%-18rem-2rem)] lg:flex-1" />
        <div className="contents lg:grid lg:min-h-0 lg:w-72 lg:shrink-0 lg:grid-rows-[auto_minmax(0,1fr)_auto]">
          <ShotCaptionSkeleton />
        </div>
      </article>
    </>
  );
}
