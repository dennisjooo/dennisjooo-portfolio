import type { MetadataRoute } from "next";
import { getSiteManifestData } from "@/lib/data/siteManifest";
import { buildSitemapEntries } from "@/lib/site-manifest/generate";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getSiteManifestData();
  return buildSitemapEntries(data);
}
