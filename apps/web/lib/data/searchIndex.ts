import "server-only";
import { desc } from "drizzle-orm";
import { db, blogs, workExperiences } from "@/lib/db";
import { cachedRead } from "@/lib/data/cached";
import { CACHE_TAGS } from "@/lib/constants/cache";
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
} from "@/lib/constants/searchLimits";

export const getSearchIndex = cachedRead(
  async () => {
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
  },
  { key: "search-index", tags: [CACHE_TAGS.blogs, CACHE_TAGS.workExperience] },
  () => ({ projects: [], workExperience: [], shots: [] }),
);
