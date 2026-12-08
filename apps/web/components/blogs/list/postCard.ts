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
