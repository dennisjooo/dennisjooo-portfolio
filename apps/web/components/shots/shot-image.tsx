"use client";

import Image from "next/image";
import { imageFrameFromUrl } from "@/components/shots/image-frame";
import { useImageLoaded } from "@/components/shared/photo/useImageLoaded";
import { PHOTO_DISPLAY_QUALITY } from "@/config/limits";
import { isUrlOnOrigin } from "@/lib/storage/urls";

// Other hosts stay unoptimized so the Next server does not fetch a pasted URL.
// The server passes the origin down because the browser cannot read the env it comes from.
export function ShotImage({
  src,
  alt,
  sizes,
  imageOrigin,
  priority = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  imageOrigin: string;
  priority?: boolean;
}) {
  const frame = imageFrameFromUrl(src) ?? { width: 0, height: 0 };
  const image = useImageLoaded();
  return (
    <Image
      {...image.props}
      src={src}
      alt={alt}
      width={frame.width}
      height={frame.height}
      sizes={sizes}
      quality={PHOTO_DISPLAY_QUALITY}
      priority={priority}
      loading="eager"
      unoptimized={!isUrlOnOrigin(src, imageOrigin)}
      className="img-fade h-auto w-full"
    />
  );
}
