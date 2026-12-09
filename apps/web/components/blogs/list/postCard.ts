import type { BlogListItem } from "@/lib/types/blogList";
import { formatProjectDate } from "@/lib/utils/projectFormatting";

export function toPostCard(post: BlogListItem) {
  return {
    title: post.title,
    description: post.description,
    slug: post.slug,
    date: formatProjectDate(post.date),
    imageUrl: post.imageUrl ?? undefined,
    type: post.type,
    readTime: `${post.readTimeMinutes} min`,
  };
}

export type PostCard = ReturnType<typeof toPostCard>;

export const POST_GRID_CLASS =
  "grid-cols-1 gap-8 md:grid-cols-2 md:gap-10 lg:grid-cols-3";
export const CERTIFICATION_GRID_CLASS =
  "grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3";
