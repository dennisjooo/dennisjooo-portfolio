export const READY_CHECK_TIMEOUT_MS = 2_000;

export const DEFAULT_PAGE_SIZE = 24;
export const ADMIN_PAGE_SIZE = 10;
export const ADMIN_PAGE_SIZES = [10, 20, 40] as const;
export type AdminPageSize = (typeof ADMIN_PAGE_SIZES)[number];
export const MAX_PAGE_SIZE = 48;
// Room for a cursor that carries a full-length, multi-byte title.
export const SHOT_CURSOR_MAX_LENGTH = 2_048;

export const IDEMPOTENCY_TTL_HOURS = 24;

export const MAX_JSON_BODY_BYTES = 64 * 1024;
export const REQUEST_ID_MAX_LENGTH = 128;

export const SHOT_TITLE_MAX_LENGTH = 200;
export const SHOT_PLACE_MAX_LENGTH = 200;
export const SHOT_NOTES_MAX_LENGTH = 4_000;
export const SHOT_URL_MAX_LENGTH = 2_048;

export const UPLOAD_REQUEST_MAX_MS = 15_000;
// Each R2 delete call. Shorter than the request so the budget is what is left.
export const UPLOAD_TIMEOUT_MS = 8_000;
export const PRESIGN_TTL_SECONDS = 5 * 60;

// Another instance's copy is not cleared by a write here, so this is its worst-case lag.
export const GALLERY_CACHE_TTL_MS = 15_000;

export const SHUTDOWN_TIMEOUT_MS = 10_000;
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const THUMB_LONGEST_SIDE = 1440;
export const THUMB_ENCODE_QUALITY = 0.86;
export const IMAGE_LONGEST_SIDE = 2560;
export const IMAGE_ENCODE_QUALITY = 0.9;
export const IMAGE_MIN_ENCODE_QUALITY = 0.72;
export const IMAGE_TARGET_BYTES = 1024 * 1024;
export const PHOTO_DISPLAY_QUALITY = 90;
export const GEOCODE_TIMEOUT_MS = 4_000;
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;
export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export function isAllowedImageMimeType(
  value: string,
): value is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(value);
}
