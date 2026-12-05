import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_CONFIG, CONTENT_CACHE_TAG } from "@/lib/constants/cache";

/**
 * `unstable_cache` stores whatever the read returns, so the fallback sits
 * outside it: a failed read is retried instead of being cached as empty.
 */
export function cachedRead<A extends unknown[], R>(
  read: (...args: A) => Promise<R>,
  key: string,
  fallback: (...args: NoInfer<A>) => R,
) {
  const cached = unstable_cache(read, [key], {
    revalidate: CACHE_CONFIG.REVALIDATE,
    tags: [CONTENT_CACHE_TAG],
  });
  return async (...args: A): Promise<R> => {
    try {
      return await cached(...args);
    } catch (error) {
      console.error(`Failed to read ${key}`, error);
      return fallback(...args);
    }
  };
}
