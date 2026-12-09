import type { MetadataRoute } from "next";
import type {
  Blog,
  Certification,
  Contact,
  SiteConfig,
  WorkExperience,
} from "@/lib/db/schema";
import type { ShotIndexEntry } from "@/schemas/shot-dto";

export type SitemapEntry = MetadataRoute.Sitemap[number];

export interface SiteManifestData {
  siteConfig: SiteConfig | null;
  workExperiences: WorkExperience[];
  projects: Blog[];
  blogPosts: Blog[];
  certifications: Certification[];
  contacts: Contact[];
  shots: ShotIndexEntry[];
}
