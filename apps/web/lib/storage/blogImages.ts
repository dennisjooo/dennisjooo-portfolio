import { eq } from "drizzle-orm";
import { db, blogs } from "@/lib/db";
import { stripPreviewSlug } from "@/lib/utils/blogPreview";
import { copy } from "@/lib/storage/r2";
import { blogFolder } from "@/lib/storage/paths";
import { extractStorageUrls } from "@/lib/storage/urls";

function isUnderSlug(url: string, slug: string): boolean {
  const { pathname } = new URL(url);
  const prefix = `/${blogFolder(slug)}/`;
  return (
    pathname.startsWith(prefix) && !pathname.slice(prefix.length).includes("/")
  );
}

/**
 * Copies a post's images into its slug folder. The caller deletes `oldUrls`
 * only after the rewritten content is saved.
 */
export async function copyBlogImagesToSlug(
  slug: string,
  imageUrl: string | null,
  blogPost: string,
): Promise<{ imageUrl: string | null; blogPost: string; oldUrls: string[] }> {
  const oldUrls = extractStorageUrls(imageUrl, blogPost).filter(
    (url) => !isUnderSlug(url, slug),
  );

  for (const oldUrl of oldUrls) {
    const filename = new URL(oldUrl).pathname.split("/").pop();
    const { url } = await copy(oldUrl, `${blogFolder(slug)}/${filename}`);
    if (imageUrl === oldUrl) imageUrl = url;
    blogPost = blogPost.split(oldUrl).join(url);
  }

  return { imageUrl, blogPost, oldUrls };
}

export async function previewOnlyImageUrls(preview: {
  slug: string;
  imageUrl: string | null;
  blogPost: string;
}): Promise<string[]> {
  const previewUrls = extractStorageUrls(preview.imageUrl, preview.blogPost);
  if (previewUrls.length === 0) return [];

  const [original] = await db
    .select({ imageUrl: blogs.imageUrl, blogPost: blogs.blogPost })
    .from(blogs)
    .where(eq(blogs.slug, stripPreviewSlug(preview.slug)));
  if (!original) return previewUrls;

  const kept = new Set(
    extractStorageUrls(original.imageUrl, original.blogPost),
  );
  return previewUrls.filter((url) => !kept.has(url));
}
