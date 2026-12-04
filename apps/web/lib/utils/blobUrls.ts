const VERCEL_BLOB_HOST_MARKER = "vercel-storage.com";
const VERCEL_BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const R2_DEV_HOST_SUFFIX = ".r2.dev";
const OBJECT_URL_PATTERN =
  /https:\/\/[a-z0-9-]+(?:\.public\.blob\.vercel-storage\.com|\.r2\.dev)\/[^\s)#]+/g;

export function isPublicObjectUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return (
      parsed.hostname.endsWith(VERCEL_BLOB_HOST_SUFFIX) ||
      parsed.hostname.endsWith(R2_DEV_HOST_SUFFIX)
    );
  } catch {
    return false;
  }
}

export function extractBlobUrls(
  imageUrl: string | null,
  blogPost: string | null,
): string[] {
  const urls = new Set<string>();

  if (
    imageUrl &&
    (imageUrl.includes(VERCEL_BLOB_HOST_MARKER) ||
      imageUrl.includes(R2_DEV_HOST_SUFFIX))
  ) {
    urls.add(imageUrl);
  }

  if (blogPost) {
    for (const match of blogPost.matchAll(OBJECT_URL_PATTERN)) {
      urls.add(match[0]);
    }
  }

  return [...urls];
}
