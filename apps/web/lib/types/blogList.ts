import type { BlogType } from "./blog";

export interface BlogListItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  date: string;
  type: BlogType;
  slug: string;
  readTimeMinutes: number;
}
