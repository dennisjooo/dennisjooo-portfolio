import { z } from "zod";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/config/limits";
import type { AllowedImageMimeType } from "@/config/limits";

export const ObjectPartSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES),
  byteLength: z.number().int().positive().max(MAX_IMAGE_BYTES),
});

export const PresignRequestSchema = z.object({
  image: ObjectPartSchema,
  thumb: ObjectPartSchema,
});

export const PresignedPutSchema = z.object({
  uploadUrl: z.url(),
  publicUrl: z.url(),
  headers: z.object({
    "content-type": z.string(),
    "content-length": z.string(),
  }),
});

export const PresignResponseSchema = z.object({
  groupId: z.uuid(),
  image: PresignedPutSchema,
  thumb: PresignedPutSchema,
});

export type PresignRequest = z.infer<typeof PresignRequestSchema>;
export type PresignResponse = z.infer<typeof PresignResponseSchema>;
export type PresignedPut = z.infer<typeof PresignedPutSchema>;

export type ObjectRole = "image" | "thumb";

const MIME_EXTENSION: Record<AllowedImageMimeType, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Everything a shot stores lives under this prefix in the shared bucket. */
export const SHOT_KEY_PREFIX = "shots/";

const GROUP_OBJECT_PATH =
  /^\/(shots\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/(?:image|thumb)\.(?:jpg|jpeg|png|webp))$/i;

export function extensionForMime(
  mime: AllowedImageMimeType,
): "jpg" | "png" | "webp" {
  return MIME_EXTENSION[mime];
}

export function objectKey(
  groupId: string,
  role: ObjectRole,
  mime: AllowedImageMimeType,
): string {
  return `${SHOT_KEY_PREFIX}${groupId}/${role}.${extensionForMime(mime)}`;
}

export function publicObjectUrl(publicOrigin: string, key: string): string {
  return `${publicOrigin}/${key}`;
}

/** The stored key for a URL this app minted on `publicOrigin`, or null for anything else. */
export function objectKeyFromPublicUrl(
  url: string,
  publicOrigin: string,
): string | null {
  let parsed: URL;
  let origin: URL;
  try {
    parsed = new URL(url);
    origin = new URL(publicOrigin);
  } catch {
    return null;
  }
  if (parsed.origin !== origin.origin) return null;
  return GROUP_OBJECT_PATH.exec(parsed.pathname)?.[1] ?? null;
}
