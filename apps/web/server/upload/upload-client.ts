import { AwsClient, AwsV4Signer } from "aws4fetch";
import type { AllowedImageMimeType } from "@/config/limits";
import {
  objectKey,
  PresignRequestSchema,
  publicObjectUrl,
  type ObjectRole,
  type PresignedPut,
  type PresignRequest,
  type PresignResponse,
} from "@/schemas/upload";
import type { AppErrorCode } from "@/server/trpc/errors";

export type UploadClientOk<T> = { ok: true } & T;
export type UploadClientResult<T> =
  UploadClientOk<T> | { ok: false; code: AppErrorCode };

export type UploadClient = {
  presign(
    input: PresignRequest,
  ): Promise<UploadClientResult<{ data: PresignResponse }>>;
  deleteObjects(keys: string[]): Promise<UploadClientResult<object>>;
};

export function createR2UploadClient(input: {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicOrigin: string;
  presignTtlSeconds: number;
  timeoutMs: number;
}): UploadClient {
  const credentials = {
    accessKeyId: input.accessKeyId,
    secretAccessKey: input.secretAccessKey,
    service: "s3",
    region: "auto",
  };
  // aws4fetch retries 10 times by default; a delete is best-effort and must stay inside the request budget.
  const client = new AwsClient({ ...credentials, retries: 0 });
  const bucketUrl = `https://${input.accountId}.r2.cloudflarestorage.com/${input.bucket}`;

  async function presignPart(
    groupId: string,
    role: ObjectRole,
    part: { contentType: AllowedImageMimeType; byteLength: number },
  ): Promise<PresignedPut> {
    const key = objectKey(groupId, role, part.contentType);
    const url = new URL(`${bucketUrl}/${key}`);
    url.searchParams.set("X-Amz-Expires", String(input.presignTtlSeconds));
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
      publicUrl: publicObjectUrl(input.publicOrigin, key),
      headers,
    };
  }

  async function deleteObject(key: string): Promise<boolean> {
    try {
      const response = await client.fetch(`${bucketUrl}/${key}`, {
        method: "DELETE",
        signal: AbortSignal.timeout(input.timeoutMs),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  return {
    async presign(body) {
      const parsed = PresignRequestSchema.safeParse(body);
      if (!parsed.success) return { ok: false, code: "validation_failed" };
      const groupId = crypto.randomUUID();
      const [image, thumb] = await Promise.all([
        presignPart(groupId, "image", parsed.data.image),
        presignPart(groupId, "thumb", parsed.data.thumb),
      ]);
      return { ok: true, data: { groupId, image, thumb } };
    },

    async deleteObjects(keys) {
      const results = await Promise.all(keys.map(deleteObject));
      return results.every(Boolean)
        ? { ok: true }
        : { ok: false, code: "internal_error" };
    },
  };
}
