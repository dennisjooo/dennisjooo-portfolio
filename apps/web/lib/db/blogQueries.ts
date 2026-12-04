import { and, count, eq, ilike } from "drizzle-orm";
import { db, blogs, type Blog } from "@/lib/db";
import { notPreviewFilter, visibleBlogsFilter } from "@/lib/db/blogFilters";
import { queryPage } from "@/lib/db/paginate";
import { calculateReadTime } from "@/lib/utils/projectFormatting";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import type { BlogStatus, BlogType } from "@/lib/types/blog";
import type { BlogListItem } from "@/lib/types/blogList";

const BLOG_SORT_COLUMNS = {
  title: blogs.title,
  type: blogs.type,
  status: blogs.status,
  createdAt: blogs.createdAt,
  updatedAt: blogs.updatedAt,
  date: blogs.date,
};

export function queryBlogList({
  scope,
  limit,
  cursor,
  type,
  status,
  searchQuery,
  sortBy,
  sortOrder,
}: {
  scope: "public" | "admin";
  limit: number;
  cursor?: string | null;
  type?: BlogType | "all";
  status?: BlogStatus;
  searchQuery?: string;
  sortBy?: string | null;
  sortOrder?: "asc" | "desc" | null;
}) {
  return queryPage({
    table: blogs,
    columns: BLOG_SORT_COLUMNS,
    defaultSort: { key: "date", dir: "desc" },
    input: { sortBy, sortOrder },
    where: and(
      notPreviewFilter(),
      type && type !== "all" ? eq(blogs.type, type) : undefined,
      searchQuery ? ilike(blogs.title, `%${searchQuery}%`) : undefined,
      scope === "public" ? visibleBlogsFilter() : undefined,
      status ? eq(blogs.status, status) : undefined,
    ),
    cursor,
    limit,
  });
}

function toBlogListItem(row: Blog): BlogListItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.imageUrl,
    date: row.date,
    type: row.type,
    slug: resolveBlogSlug(row.title, row.slug),
    readTimeMinutes: calculateReadTime(row.blogPost),
  };
}

export async function queryPublicBlogListItems(
  cursor: string | null,
  limit: number,
  type?: BlogType | "all",
) {
  const { items, pagination } = await queryBlogList({
    scope: "public",
    cursor,
    limit,
    type,
  });
  return { items: items.map(toBlogListItem), pagination };
}

export async function countBlogsByStatus(): Promise<
  Record<BlogStatus, number>
> {
  const rows = await db
    .select({ status: blogs.status, count: count() })
    .from(blogs)
    .where(notPreviewFilter())
    .groupBy(blogs.status);
  const counts: Record<BlogStatus, number> = {
    draft: 0,
    scheduled: 0,
    published: 0,
  };
  for (const row of rows) counts[row.status] = row.count;
  return counts;
}
