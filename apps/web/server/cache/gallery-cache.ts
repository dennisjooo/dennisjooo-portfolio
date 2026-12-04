import { DEFAULT_PAGE_SIZE, GALLERY_CACHE_TTL_MS } from "@/config/limits";
import type { ShotListInput } from "@/schemas/shot";
import type { ShotPublicPage } from "@/schemas/shot-dto";
import { DEFAULT_SHOT_SORT } from "@/schemas/shot-sort";

export function isCachedGalleryView(input: ShotListInput): boolean {
  return (
    !input.cursor &&
    input.sort === DEFAULT_SHOT_SORT.key &&
    input.direction === DEFAULT_SHOT_SORT.direction &&
    input.limit === DEFAULT_PAGE_SIZE
  );
}

// Process-local cache-aside. No shared cache: another instance keeps its own copy
// until its TTL, which is why the TTL stays short.
// Pages and route handlers can load separate copies of a module. The write in /api/trpc
// must clear the same cache the gallery page reads, so it lives on globalThis.
const globalForCache = globalThis as typeof globalThis & {
  shotLogGallery?: {
    entry?: { page: ShotPublicPage; expiresAt: number };
    generation: number;
  };
};
const cache = (globalForCache.shotLogGallery ??= { generation: 0 });

export async function getCachedGallery(
  load: () => Promise<ShotPublicPage>,
): Promise<ShotPublicPage> {
  if (cache.entry && Date.now() < cache.entry.expiresAt) {
    return cache.entry.page;
  }
  const startedAt = cache.generation;
  const page = await load();
  // A load that started before a write must not store the pre-write page.
  if (cache.generation === startedAt) {
    cache.entry = { page, expiresAt: Date.now() + GALLERY_CACHE_TTL_MS };
  }
  return page;
}

export function invalidateGallery(): void {
  cache.generation += 1;
  cache.entry = undefined;
}
