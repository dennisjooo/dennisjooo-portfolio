"use client";

import type { RemotePattern } from "next/dist/shared/lib/image-config";
import Image from "next/image";
import { imageFrameFromUrl } from "@/components/shots/image-frame";
import { isAllowListedImageUrl } from "@/config/image-hosts";
import { PHOTO_DISPLAY_QUALITY } from "@/config/limits";

// Hosts outside images.remotePatterns stay unoptimized so the Next server does not fetch a pasted URL.
// The server passes imagePatterns down because the browser cannot read the env they come from.
// natural keeps the file ratio. fill crops into a reserved box.
export function ShotImage({
  src,
  alt,
  sizes,
  imagePatterns,
  priority = false,
  natural = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  imagePatterns: readonly RemotePattern[];
  priority?: boolean;
  natural?: boolean;
}) {
  const unoptimized = !isAllowListedImageUrl(src, imagePatterns);
  if (natural) {
    // width and height are what next/image uses to reserve the ratio. 0 means
    // the URL had no w/h, so the file keeps the old natural layout.
    const frame = imageFrameFromUrl(src) ?? { width: 0, height: 0 };
    return (
      <Image
        src={src}
        alt={alt}
        width={frame.width}
        height={frame.height}
        sizes={sizes}
        quality={PHOTO_DISPLAY_QUALITY}
        priority={priority}
        // Pages are small and fetched ahead of the scroll, so load them now rather than at the browser's lazy threshold.
        loading="eager"
        unoptimized={unoptimized}
        className="h-auto w-full"
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={PHOTO_DISPLAY_QUALITY}
      priority={priority}
      unoptimized={unoptimized}
      className="object-cover"
    />
  );
}
