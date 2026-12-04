import { AwsClient, AwsV4Signer } from "aws4fetch";
import {
  PRESIGN_TTL_SECONDS,
  UPLOAD_TIMEOUT_MS,
  type AllowedImageMimeType,
} from "@/config/limits";
import { publicObjectUrl, r2Config } from "@/lib/storage/r2";
import { isUrlOnOrigin } from "@/lib/storage/urls";
import {
  objectKey,
  objectKeyFromPublicUrl,
  type ObjectRole,
  type PresignedPut,
  type PresignRequest,
  type PresignResponse,
} from "@/schemas/upload";

type ShotUrls = { imageUrl: string; thumbUrl: string };

function connect() {
  const config = r2Config();
  return {
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      service: "s3",
      region: "auto",
    },
    bucketUrl: `https://${config.accountId}.r2.cloudflarestorage.com/${config.bucket}`,
  };
}

export async function presignShotUpload(
  input: PresignRequest,
): Promise<PresignResponse> {
  const { credentials, bucketUrl } = connect();
  const groupId = crypto.randomUUID();

  async function presignPart(
    role: ObjectRole,
    part: { contentType: AllowedImageMimeType; byteLength: number },
  ): Promise<PresignedPut> {
    const key = objectKey(groupId, role, part.contentType);
    const url = new URL(`${bucketUrl}/${key}`);
    url.searchParams.set("X-Amz-Expires", String(PRESIGN_TTL_SECONDS));
    const headers = {
      "content-type": part.contentType,
      "content-length": String(part.byteLength),
    };
    // allHeaders signs content-type and content-length, so the URL takes one size and type only.
    const signed = await new AwsV4Signer({
      ...credentials,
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
  return { groupId, image, thumb };
}

export async function deleteShotObjects(urls: ShotUrls): Promise<string[]> {
  const { publicOrigin } = r2Config();
  const keys = new Set(
    [urls.imageUrl, urls.thumbUrl]
      .map((url) => objectKeyFromPublicUrl(url, publicOrigin))
      .filter((key) => key !== null),
  );
  if (keys.size === 0) return [];

  const { credentials, bucketUrl } = connect();
  // aws4fetch retries 10 times by default; a delete is best-effort and must stay inside the request budget.
  const client = new AwsClient({ ...credentials, retries: 0 });
  const failed = await Promise.all(
    [...keys].map(async (key) => {
      try {
        const response = await client.fetch(`${bucketUrl}/${key}`, {
          method: "DELETE",
          signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
        });
        return response.ok ? null : key;
      } catch {
        return key;
      }
    }),
  );
  return failed.filter((key) => key !== null);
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
