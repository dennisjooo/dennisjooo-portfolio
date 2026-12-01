import { del, list } from "@vercel/blob";
import { isPublicVercelBlobUrl } from "@/lib/utils/blobUrls";
import { certificationsBlobPrefix } from "@/lib/utils/blobPaths";

export async function deleteCertificationBlobs(
  id: string,
  link: string | null | undefined,
): Promise<void> {
  const urls = new Set<string>();

  if (link && isPublicVercelBlobUrl(link)) {
    urls.add(link);
  }

  const { blobs } = await list({ prefix: certificationsBlobPrefix(id) });
  for (const blob of blobs) {
    urls.add(blob.url);
  }

  if (urls.size === 0) return;

  await del([...urls]);
}
