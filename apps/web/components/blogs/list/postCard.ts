import type { BlogListItem } from "@/lib/types/blogList";
import { formatProjectDate } from "@/lib/utils/projectFormatting";

export function toPostCard(post: BlogListItem) {
  return {
    title: post.title,
    description: post.description,
    slug: post.slug,
    date: formatProjectDate(post.date, true),
    imageUrl: post.imageUrl ?? undefined,
    type: post.type,
    readTime: `${post.readTimeMinutes} min`,
  };
}

export type PostCard = ReturnType<typeof toPostCard>;

export const formatPostNumber = (position: number) =>
  String(position).padStart(2, "0");
