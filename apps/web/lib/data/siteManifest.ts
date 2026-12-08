import "server-only";
import { unstable_cache } from "next/cache";
import { CACHE_CONFIG, CONTENT_CACHE_TAG } from "@/lib/constants/cache";
import { db } from "@/lib/db";
import { fetchSiteData } from "@/lib/site-manifest/fetchSiteData";

export const getSiteManifestData = unstable_cache(
  () => fetchSiteData(db),
  ["site-manifest"],
  { revalidate: CACHE_CONFIG.MANIFEST_REVALIDATE, tags: [CONTENT_CACHE_TAG] },
);
