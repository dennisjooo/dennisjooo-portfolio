import "server-only";
import { and, arrayContains, eq, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db, blogs, type Blog } from "@/lib/db";
import { CACHE_CONFIG, CONTENT_CACHE_TAG } from "@/lib/constants/cache";
import {
  FEATURED_POST_COUNT,
  PUBLIC_LIST_PAGE_SIZE,
} from "@/lib/constants/blogsList";
import { queryPublicBlogListItems } from "@/lib/db/blogQueries";
import { visibleBlogsFilter } from "@/lib/db/blogFilters";
import { cachedRead } from "@/lib/data/cached";
import { emptyPage } from "@/lib/types/pagination";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import type { BlogType } from "@/lib/types/blog";
import type { BlogListItem } from "@/lib/types/blogList";

export async function findBlogBySlug(
  slug: string,
  filter?: SQL,
): Promise<Blog | null> {
  const [match] = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.slug, slug), filter));
  if (match) return match;

  const allSlugs = await db
    .select({ id: blogs.id, title: blogs.title, slug: blogs.slug })
    .from(blogs)
    .where(filter);
  const fallback = allSlugs.find(
    (row) => resolveBlogSlug(row.title, row.slug) === slug,
  );
  const [row] = await db
    .select()
    .from(blogs)
    .where(
      fallback
        ? eq(blogs.id, fallback.id)
        : and(arrayContains(blogs.oldSlugs, [slug]), filter),
    );
  return row ?? null;
}

export const getFeaturedProjects = cachedRead(
  async (): Promise<BlogListItem[]> =>
    (await queryPublicBlogListItems(null, FEATURED_POST_COUNT)).items,
  "featured-projects",
  () => [],
);

export const getBlogs = cachedRead(
  (
    cursor: string | null = null,
    limit: number = PUBLIC_LIST_PAGE_SIZE,
    type?: BlogType | "all",
  ) => queryPublicBlogListItems(cursor, limit, type),
  "blogs-list",
  (...[, limit = PUBLIC_LIST_PAGE_SIZE]) => emptyPage<BlogListItem>(limit),
);

export const getPublishedBlogBySlug = unstable_cache(
  (slug: string) => findBlogBySlug(slug, visibleBlogsFilter()),
  ["blog-by-slug"],
  { revalidate: CACHE_CONFIG.REVALIDATE, tags: [CONTENT_CACHE_TAG] },
);
