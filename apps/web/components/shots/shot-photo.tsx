"use client";

import type { Frame } from "@/components/shots/image-frame";
import Image from "next/image";
import { useRef, useState } from "react";
import { PhotoView } from "react-photo-view";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { PHOTO_DISPLAY_QUALITY } from "@/config/limits";
import { cn } from "@/lib/utils";
import { ContactLoader } from "@/components/loader/ContactLoader";

export function ShotPhoto({
  src,
  sizes,
  unoptimized,
  onReady,
}: {
  src: string;
  sizes: string;
  unoptimized: boolean;
  onReady?: (frame?: Frame) => void;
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
        className="absolute inset-0 block cursor-zoom-in touch-pan-y overflow-hidden rounded-none border-0 bg-transparent p-0 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none max-lg:bottom-28"
      >
        {ready ? null : (
          <div className="absolute inset-0 grid place-items-center bg-muted text-muted-foreground">
            <ContactLoader size="lg" />
          </div>
        )}
        <Image
          src={src}
          alt=""
          fill
          sizes={sizes}
          quality={PHOTO_DISPLAY_QUALITY}
          priority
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
