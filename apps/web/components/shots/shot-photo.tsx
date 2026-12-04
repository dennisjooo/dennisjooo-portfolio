"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { PhotoView } from "react-photo-view";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { PHOTO_DISPLAY_QUALITY } from "@/config/limits";
import { cn } from "@/lib/utils";

export function ShotPhoto({
  src,
  alt,
  sizes,
  priority = false,
  unoptimized,
  onReady,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  unoptimized: boolean;
  onReady?: (frame?: { width: number; height: number }) => void;
}) {
  const [ready, setReady] = useState(false);
  const notified = useRef(false);

  const finish = (img?: HTMLImageElement | null) => {
    if (notified.current) return;
    notified.current = true;
    setReady(true);
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const next = { width: img.naturalWidth, height: img.naturalHeight };
      onReady?.(next);
      return;
    }
    onReady?.();
  };

  return (
    <PhotoView src={src}>
      <button
        type="button"
        aria-label={SHOT_COPY.viewPhoto}
        className="absolute inset-0 block cursor-zoom-in touch-pan-y overflow-hidden rounded-none border-0 bg-transparent p-0 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {ready ? null : (
          <div className="absolute inset-0 animate-pulse bg-muted motion-reduce:animate-none" />
        )}
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          quality={PHOTO_DISPLAY_QUALITY}
          priority={priority}
          unoptimized={unoptimized}
          className={cn("object-contain", ready ? "opacity-100" : "opacity-0")}
          onLoad={(event) => finish(event.currentTarget)}
          onError={() => finish()}
          ref={(img) => {
            if (img?.complete) finish(img.naturalWidth > 0 ? img : null);
          }}
        />
      </button>
    </PhotoView>
  );
}
