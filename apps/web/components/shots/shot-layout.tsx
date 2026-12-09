"use client";

import {
  SHOT_ARTICLE_CLASS,
  SHOT_PHOTO_BOX_CLASS,
  SHOT_SIDE_COLUMN_CLASS,
  shotFrameStyle,
} from "@/components/shots/shot-frame-classes";
import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import { PhotoPreviewProvider } from "@/components/shared/photo/PhotoPreviewProvider";
import { ShotBackLink } from "@/components/shots/shot-back-link";
import {
  FALLBACK_FRAME,
  imageFrameFromUrl,
  type Frame,
} from "@/components/shots/image-frame";
import { ShotCaptionSkeleton } from "@/components/shots/shot-caption-skeleton";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotDim } from "@/components/shots/shot-dim";
import { ShotSwipeArea } from "@/components/shots/shot-nav";
import { ShotPhoto } from "@/components/shots/shot-photo";
import { cn } from "@/lib/utils";

export function ShotLayout({
  src,
  sizes,
  unoptimized,
  previousHref,
  nextHref,
  children,
}: {
  src: string;
  sizes: string;
  unoptimized: boolean;
  previousHref?: string | null;
  nextHref?: string | null;
  children: ReactNode;
}) {
  const [frame, setFrame] = useState<Frame>(
    () => imageFrameFromUrl(src) ?? FALLBACK_FRAME,
  );
  const [ready, setReady] = useState(false);

  const onReady = useCallback((next?: Frame) => {
    if (next && next.width > 0 && next.height > 0) setFrame(next);
    setReady(true);
  }, []);

  // The provider sits outside the swipe area, so swipes inside the viewer
  // do not change shots.
  return (
    <PhotoPreviewProvider>
      <article
        className={SHOT_ARTICLE_CLASS}
        style={shotFrameStyle(frame)}
        {...(ready ? { "data-shot-ready": "" } : { "aria-busy": "true" })}
      >
        <ShotBackLink />
        {ready ? null : <p className="sr-only">{SHOT_COPY.loading}</p>}
        <ShotSwipeArea
          className={cn(
            // Pinned where it starts (header plus back link), so it never travels.
            "sticky top-[calc(var(--site-header-h)+var(--shot-back-h))] z-0 lg:relative lg:top-0",
            SHOT_PHOTO_BOX_CLASS,
          )}
          previousHref={previousHref ?? null}
          nextHref={nextHref ?? null}
        >
          <ShotPhoto
            src={src}
            sizes={sizes}
            unoptimized={unoptimized}
            onReady={onReady}
          />
          <ShotDim />
        </ShotSwipeArea>
        <div
          className={cn(
            SHOT_SIDE_COLUMN_CLASS,
            "lg:max-h-(--shot-frame-h) lg:overflow-hidden",
          )}
        >
          {ready ? null : <ShotCaptionSkeleton />}
          <div className={ready ? "contents" : "hidden"}>{children}</div>
        </div>
      </article>
    </PhotoPreviewProvider>
  );
}
