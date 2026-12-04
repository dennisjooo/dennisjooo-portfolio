import { getEnv } from "@/config/env";
import { PRESIGN_TTL_SECONDS, UPLOAD_TIMEOUT_MS } from "@/config/limits";
import {
  createR2UploadClient,
  type UploadClient,
} from "@/server/upload/upload-client";

let client: UploadClient | undefined;

export function getUploadClient(): UploadClient {
  if (client) return client;
  const env = getEnv();
  client = createR2UploadClient({
    accountId: env.R2_ACCOUNT_ID,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    bucket: env.R2_BUCKET,
    publicOrigin: env.R2_PUBLIC_ORIGIN,
    presignTtlSeconds: PRESIGN_TTL_SECONDS,
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });
  return client;
}
