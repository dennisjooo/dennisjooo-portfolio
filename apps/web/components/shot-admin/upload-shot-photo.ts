import type {
  PresignRequest,
  PresignResponse,
  PresignedPut,
} from "@/schemas/upload";
import { encodeShotPhoto } from "@/components/shot-admin/make-shot-thumb";
import { isAllowedImageMimeType } from "@/config/limits";

export type PreparedShotPhoto = {
  signed: PresignResponse;
  image: Blob;
  thumb: Blob;
  thumbSize: { width: number; height: number };
};

// The gallery lays out columns from w and h on the thumb URL before the file loads.
export function thumbUrlWithFrame(prepared: PreparedShotPhoto): string {
  const url = new URL(prepared.signed.thumb.publicUrl);
  url.searchParams.set("w", String(prepared.thumbSize.width));
  url.searchParams.set("h", String(prepared.thumbSize.height));
  return url.toString();
}

export async function putToR2(put: PresignedPut, body: Blob): Promise<void> {
  const response = await fetch(put.uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": put.headers["content-type"],
    },
    body,
  });
  if (!response.ok) {
    throw new Error("R2 put failed");
  }
}

export async function prepareShotPhoto(
  file: File,
  presign: (input: PresignRequest) => Promise<PresignResponse>,
): Promise<PreparedShotPhoto> {
  const encoded = await encodeShotPhoto(file);
  const imageType = encoded.image.type || file.type;
  const thumbType = encoded.thumb.type;
  if (
    !isAllowedImageMimeType(imageType) ||
    !isAllowedImageMimeType(thumbType)
  ) {
    throw new Error("Could not encode a thumbnail.");
  }
  const signed = await presign({
    image: { contentType: imageType, byteLength: encoded.image.size },
    thumb: { contentType: thumbType, byteLength: encoded.thumb.size },
  });
  return {
    signed,
    image: encoded.image,
    thumb: encoded.thumb,
    thumbSize: encoded.thumbSize,
  };
}

export async function putPreparedShotPhoto(
  prepared: PreparedShotPhoto,
): Promise<{ imageUrl: string; thumbUrl: string }> {
  await Promise.all([
    putToR2(prepared.signed.image, prepared.image),
    putToR2(prepared.signed.thumb, prepared.thumb),
  ]);
  return {
    imageUrl: prepared.signed.image.publicUrl,
    thumbUrl: thumbUrlWithFrame(prepared),
  };
}
