import { LRUCache } from "lru-cache";
import { DEFAULT_PAGE_SIZE } from "@/config/limits";
import type { ShotListInput } from "@/schemas/shot";
import type { ShotPublicPage } from "@/schemas/shot-dto";
import { DEFAULT_SHOT_SORT } from "@/schemas/shot-sort";

export type GalleryCache = {
  getOrLoad(load: () => Promise<ShotPublicPage>): Promise<ShotPublicPage>;
  invalidate(): void;
};

const KEY = "gallery";

/** One entry, so only the page a visitor lands on: first page, default order and size. */
export function isCachedGalleryView(input: ShotListInput): boolean {
  return (
    !input.cursor &&
    input.sort === DEFAULT_SHOT_SORT.key &&
    input.direction === DEFAULT_SHOT_SORT.direction &&
    input.limit === DEFAULT_PAGE_SIZE
  );
}

// Process-local cache-aside (7.9). No shared cache: another instance keeps its own copy
// until its TTL, which is why the TTL stays short.
export function createGalleryCache(input: { ttlMs: number }): GalleryCache {
  const cache = new LRUCache<string, ShotPublicPage>({
    max: 1,
    ttl: input.ttlMs,
  });
  // Bumped on every invalidate, so a load that started before a write cannot store the
  // pre-write page after that write cleared the cache.
  let generation = 0;

  return {
    async getOrLoad(load) {
      const hit = cache.get(KEY);
      if (hit) return hit;
      const startedAt = generation;
      const page = await load();
      if (generation === startedAt) cache.set(KEY, page);
      return page;
    },

    invalidate() {
      generation += 1;
      cache.delete(KEY);
    },
  };
}
