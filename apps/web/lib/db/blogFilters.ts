import { and, eq, like, lte, not, or, sql, type SQL } from "drizzle-orm";
import { PREVIEW_SLUG_SUFFIX } from "@/lib/utils/blogPreview";
import { blogs } from "./schema";

export function visibleBlogsFilter(): SQL {
  return or(
    eq(blogs.status, "published"),
    and(eq(blogs.status, "scheduled"), lte(blogs.publishAt, sql`now()`)),
  )!;
}

/** Leaves out the throwaway rows the editor creates for previews. */
export function notPreviewFilter(): SQL {
  return not(like(blogs.slug, `%${PREVIEW_SLUG_SUFFIX}`));
}
