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

/** Copies a post's images into its slug folder and points the post at the copies. */
export async function copyBlogImagesToSlug(
  slug: string,
  imageUrl: string | null,
  blogPost: string,
): Promise<{ imageUrl: string | null; blogPost: string }> {
  const oldUrls = extractStorageUrls(imageUrl, blogPost).filter(
    (url) => !isUnderSlug(url, slug),
  );

  for (const oldUrl of oldUrls) {
    const filename = new URL(oldUrl).pathname.split("/").pop();
    const { url } = await copy(oldUrl, `${blogFolder(slug)}/${filename}`);
    if (imageUrl === oldUrl) imageUrl = url;
    blogPost = blogPost.split(oldUrl).join(url);
  }

  return { imageUrl, blogPost };
}
