"use client";

import type { RemotePattern } from "next/dist/shared/lib/image-config";
import Image from "next/image";
import { imageFrameFromUrl } from "@/components/shots/image-frame";
import { isAllowListedImageUrl } from "@/config/image-hosts";
import { PHOTO_DISPLAY_QUALITY } from "@/config/limits";

// Hosts outside images.remotePatterns stay unoptimized so the Next server does not fetch a pasted URL.
// The server passes imagePatterns down because the browser cannot read the env they come from.
export function ShotImage({
  src,
  alt,
  sizes,
  imagePatterns,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  imagePatterns: readonly RemotePattern[];
  priority?: boolean;
}) {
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
      loading="eager"
      unoptimized={!isAllowListedImageUrl(src, imagePatterns)}
      className="h-auto w-full"
    />
  );
}
