import { AwsV4Signer } from "aws4fetch";
import {
  PRESIGN_TTL_SECONDS,
  type AllowedImageMimeType,
} from "@/config/limits";
import { SHOTS_FOLDER } from "@/lib/storage/paths";
import {
  deleteInBackground,
  publicObjectUrl,
  r2Config,
  r2Endpoint,
} from "@/lib/storage/r2";
import { isUrlOnOrigin } from "@/lib/storage/urls";
import type {
  PresignedPut,
  PresignRequest,
  PresignResponse,
} from "@/schemas/upload";

type ShotUrls = { imageUrl: string; thumbUrl: string };

const MIME_EXTENSION: Record<AllowedImageMimeType, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const GROUP_OBJECT_PATH = new RegExp(
  `^/${SHOTS_FOLDER}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(?:image|thumb)\\.(?:jpg|jpeg|png|webp)$`,
  "i",
);

export async function presignShotUpload(
  input: PresignRequest,
): Promise<PresignResponse> {
  const config = r2Config();
  const groupId = crypto.randomUUID();

  async function presignPart(
    role: "image" | "thumb",
    part: { contentType: AllowedImageMimeType; byteLength: number },
  ): Promise<PresignedPut> {
    const key = `${SHOTS_FOLDER}/${groupId}/${role}.${MIME_EXTENSION[part.contentType]}`;
    const url = new URL(`${r2Endpoint()}/${config.bucket}/${key}`);
    url.searchParams.set("X-Amz-Expires", String(PRESIGN_TTL_SECONDS));
    const headers = {
      "content-type": part.contentType,
      "content-length": String(part.byteLength),
    };
    // allHeaders signs content-type and content-length, so the URL takes one size and type only.
    const signed = await new AwsV4Signer({
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      service: "s3",
      region: "auto",
      method: "PUT",
      url: url.toString(),
      headers,
      signQuery: true,
      allHeaders: true,
    }).sign();
    return {
      uploadUrl: signed.url.toString(),
      publicUrl: publicObjectUrl(key),
      headers,
    };
  }

  const [image, thumb] = await Promise.all([
    presignPart("image", input.image),
    presignPart("thumb", input.thumb),
  ]);
  return { image, thumb };
}

/** Shot deletes only accept keys this module could have written. */
export function deleteShotObjects(urls: ShotUrls): void {
  const { publicOrigin } = r2Config();
  deleteInBackground(
    [urls.imageUrl, urls.thumbUrl].filter(
      (url) =>
        isUrlOnOrigin(url, publicOrigin) &&
        GROUP_OBJECT_PATH.test(new URL(url).pathname),
    ),
  );
}

export function foreignUrlIssues(urls: ShotUrls) {
  const { publicOrigin } = r2Config();
  return (["imageUrl", "thumbUrl"] as const)
    .filter((field) => !isUrlOnOrigin(urls[field], publicOrigin))
    .map((path) => ({
      path,
      message: "Use a photo uploaded through this form.",
    }));
}
