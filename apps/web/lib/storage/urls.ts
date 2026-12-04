const LEGACY_BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";
const R2_DEV_HOST_SUFFIX = ".r2.dev";
const OBJECT_URL_PATTERN =
  /https:\/\/[a-z0-9-]+(?:\.public\.blob\.vercel-storage\.com|\.r2\.dev)\/[^\s)#]+/g;

function hasHostSuffix(url: string, suffix: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(suffix);
  } catch {
    return false;
  }
}

export function isLegacyBlobUrl(url: string): boolean {
  return hasHostSuffix(url, LEGACY_BLOB_HOST_SUFFIX);
}

export function isPublicObjectUrl(url: string): boolean {
  return isLegacyBlobUrl(url) || hasHostSuffix(url, R2_DEV_HOST_SUFFIX);
}

export function isUrlOnOrigin(src: string, origin: string): boolean {
  try {
    return new URL(src).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}

export function extractStorageUrls(
  imageUrl: string | null | undefined,
  markdown: string | null | undefined,
): string[] {
  const urls = new Set<string>();
  if (imageUrl && isPublicObjectUrl(imageUrl)) urls.add(imageUrl);
  for (const match of (markdown ?? "").matchAll(OBJECT_URL_PATTERN)) {
    urls.add(match[0]);
  }
  return [...urls];
}
