import { desc } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "@/lib/db/schema";
import {
  blogs,
  certifications,
  contacts,
  siteConfig,
  workExperiences,
  type Blog,
} from "@/lib/db/schema";
import { visibleBlogsFilter } from "@/lib/db/blogFilters";
import { contactsOrderBy, workExperienceOrderBy } from "@/lib/db/siteQueries";
import { getActiveShotIndex } from "@/server/shot/active-shots";
import type { SiteManifestData } from "./types";

type SiteDb = NeonHttpDatabase<typeof schema>;

function partitionVisibleBlogs(
  allBlogs: Blog[],
): Pick<SiteManifestData, "projects" | "blogPosts"> {
  const projects = allBlogs.filter((blog) => blog.type === "project");
  const blogPosts = allBlogs.filter((blog) => blog.type === "blog");
  return { projects, blogPosts };
}

export async function fetchSiteData(db: SiteDb): Promise<SiteManifestData> {
  const [
    configRows,
    workRows,
    visibleBlogs,
    certificationRows,
    contactRows,
    shots,
  ] = await Promise.all([
    db.select().from(siteConfig).limit(1),
    db
      .select()
      .from(workExperiences)
      .orderBy(...workExperienceOrderBy()),
    db
      .select()
      .from(blogs)
      .where(visibleBlogsFilter())
      .orderBy(desc(blogs.date), desc(blogs.id)),
    db.select().from(certifications).orderBy(desc(certifications.date)),
    db
      .select()
      .from(contacts)
      .orderBy(...contactsOrderBy()),
    getActiveShotIndex(),
  ]);

  const { projects, blogPosts } = partitionVisibleBlogs(visibleBlogs);

  return {
    siteConfig: configRows[0] ?? null,
    workExperiences: workRows,
    projects,
    blogPosts,
    certifications: certificationRows,
    contacts: contactRows,
    shots,
  };
}
