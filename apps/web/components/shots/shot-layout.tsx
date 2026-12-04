"use client";

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useState } from "react";
import { PhotoPreviewProvider } from "@/components/shared/photo/PhotoPreviewProvider";
import { imageFrameFromUrl } from "@/components/shots/image-frame";
import { ShotCaptionSkeleton } from "@/components/shots/shot-caption-skeleton";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { ShotDim } from "@/components/shots/shot-dim";
import { ShotSwipeArea } from "@/components/shots/shot-nav";
import { ShotPhoto } from "@/components/shots/shot-photo";
import { cn } from "@/lib/utils";

type Frame = { width: number; height: number };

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
  const [frame, setFrame] = useState<Frame | null>(() =>
    imageFrameFromUrl(src),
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
        className="mx-auto w-full max-w-[45rem] min-w-0 px-4 pt-4 lg:flex lg:max-h-(--shot-frame-h) lg:max-w-[90rem] lg:items-start lg:justify-center lg:gap-8 lg:px-8"
        style={
          frame
            ? ({
                "--shot-w": frame.width,
                "--shot-h": frame.height,
              } as CSSProperties)
            : undefined
        }
        {...(ready ? { "data-shot-ready": "" } : { "aria-busy": "true" })}
      >
        {ready ? null : <p className="sr-only">{SHOT_COPY.loading}</p>}
        {/* Below lg the photo fills the first screen and stays put; caption and story slide over it. From lg: photo left, details right. */}
        <ShotSwipeArea
          className={cn(
            "sticky top-0 z-0 w-full min-w-0 max-lg:h-(--shot-frame-h) max-lg:min-h-48 lg:relative lg:max-h-(--shot-frame-h)",
            frame ? "shot-photo-box" : "lg:h-(--shot-frame-h) lg:min-h-64",
          )}
          previousHref={previousHref ?? null}
          nextHref={nextHref ?? null}
        >
          <ShotPhoto
            src={src}
            alt=""
            sizes={sizes}
            priority
            unoptimized={unoptimized}
            onReady={onReady}
          />
          <ShotDim />
        </ShotSwipeArea>
        <div className="contents lg:grid lg:max-h-(--shot-frame-h) lg:w-72 lg:shrink-0 lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:overflow-hidden">
          {ready ? null : <ShotCaptionSkeleton />}
          <div className={ready ? "contents" : "hidden"}>{children}</div>
        </div>
      </article>
    </PhotoPreviewProvider>
  );
}
