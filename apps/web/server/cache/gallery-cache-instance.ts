import { GALLERY_CACHE_TTL_MS } from "@/config/limits";
import {
  createGalleryCache,
  type GalleryCache,
} from "@/server/cache/gallery-cache";

// Pages and route handlers can load separate copies of a module. The write in /api/trpc
// must clear the same cache the gallery page reads, so it lives on globalThis.
const globalForCache = globalThis as typeof globalThis & {
  shotLogGalleryCache?: GalleryCache;
};

export function getGalleryCache(): GalleryCache {
  globalForCache.shotLogGalleryCache ??= createGalleryCache({
    ttlMs: GALLERY_CACHE_TTL_MS,
  });
  return globalForCache.shotLogGalleryCache;
}
