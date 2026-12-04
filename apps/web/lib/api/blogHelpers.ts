import { db, blogs } from "@/lib/db";
import { eq } from "drizzle-orm";
import { extractBlobUrls } from "@/lib/utils/blobUrls";
import { stripPreviewSlug } from "@/lib/db/blogPreview";

export async function getPreviewExclusiveBlobUrls(
  previewImageUrl: string | null,
  previewBlogPost: string | null,
  previewSlug: string,
): Promise<string[]> {
  const previewUrls = extractBlobUrls(previewImageUrl, previewBlogPost);
  if (previewUrls.length === 0) return [];

  const originalSlug = stripPreviewSlug(previewSlug);
  const [original] = await db
    .select({ imageUrl: blogs.imageUrl, blogPost: blogs.blogPost })
    .from(blogs)
    .where(eq(blogs.slug, originalSlug));

  if (!original) return previewUrls;

  const originalUrls = new Set(
    extractBlobUrls(original.imageUrl, original.blogPost),
  );
  return previewUrls.filter((url) => !originalUrls.has(url));
}
