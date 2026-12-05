import type {
  PresignRequest,
  PresignResponse,
  PresignedPut,
} from "@/schemas/upload";
import { encodeShotPhoto } from "@/components/shot-admin/make-shot-thumb";
import { withImageFrame } from "@/components/shots/image-frame";
import { isAllowedImageMimeType } from "@/config/limits";

async function putToR2(put: PresignedPut, body: Blob): Promise<void> {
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

/** Encodes, presigns and uploads. Resolves with the stored URLs only once both objects exist. */
export async function uploadShotPhoto(
  file: File,
  presign: (input: PresignRequest) => Promise<PresignResponse>,
): Promise<{ imageUrl: string; thumbUrl: string }> {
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
  await Promise.all([
    putToR2(signed.image, encoded.image),
    putToR2(signed.thumb, encoded.thumb),
  ]);
  return {
    imageUrl: signed.image.publicUrl,
    thumbUrl: withImageFrame(signed.thumb.publicUrl, encoded.thumbSize),
  };
}
