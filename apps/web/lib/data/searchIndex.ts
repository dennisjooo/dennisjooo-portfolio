import "server-only";
import { unstable_cache } from "next/cache";
import { desc } from "drizzle-orm";
import { db, blogs, workExperiences } from "@/lib/db";
import { CACHE_CONFIG, CACHE_TAGS } from "@/lib/constants/cache";
import { visibleBlogsFilter } from "@/lib/db/blogFilters";
import {
  normalizeResponsibilities,
  workExperienceOrderBy,
} from "@/lib/db/siteQueries";
import { fetchShotIndex } from "@/lib/site-manifest/fetchShotIndex";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import {
  SEARCH_BODY_LIMIT,
  SEARCH_INDEX_BLOG_LIMIT,
  SEARCH_INDEX_WORK_LIMIT,
} from "@/lib/command-palette/searchLimits";

export const getSearchIndex = unstable_cache(
  async () => {
    try {
      const [projectRows, workRows, shots] = await Promise.all([
        db
          .select({
            title: blogs.title,
            description: blogs.description,
            blogPost: blogs.blogPost,
            slug: blogs.slug,
            type: blogs.type,
            date: blogs.date,
          })
          .from(blogs)
          .where(visibleBlogsFilter())
          .orderBy(desc(blogs.date), desc(blogs.id))
          .limit(SEARCH_INDEX_BLOG_LIMIT),
        db
          .select({
            id: workExperiences.id,
            title: workExperiences.title,
            company: workExperiences.company,
            date: workExperiences.date,
            responsibilities: workExperiences.responsibilities,
          })
          .from(workExperiences)
          .orderBy(...workExperienceOrderBy())
          .limit(SEARCH_INDEX_WORK_LIMIT),
        fetchShotIndex(db),
      ]);

      return {
        shots,
        projects: projectRows.map((project) => ({
          ...project,
          blogPost: project.blogPost.slice(0, SEARCH_BODY_LIMIT),
          slug: resolveBlogSlug(project.title, project.slug),
        })),
        workExperience: workRows.map((work) => ({
          ...work,
          responsibilities: normalizeResponsibilities(work.responsibilities),
        })),
      };
    } catch (error) {
      console.error("Failed to fetch search index", error);
      return { projects: [], workExperience: [], shots: [] };
    }
  },
  ["search-index"],
  {
    revalidate: CACHE_CONFIG.REVALIDATE,
    tags: [CACHE_TAGS.blogs, CACHE_TAGS.workExperience],
  },
);
