export const CACHE_CONFIG = {
  REVALIDATE: 60,
  MANIFEST_REVALIDATE: 3600,
} as const;

/** Every cached content read carries this tag and every content write expires it. */
export const CONTENT_CACHE_TAG = "content";

export const STATUS_CACHE_TTL_MS = 5 * 60 * 1000;
