import { blogFolder } from "@/lib/storage/paths";
import { uploadFile } from "@/lib/storage/uploadFile";
import { isPublicObjectUrl } from "@/lib/storage/urls";
import { splitImageSize } from "@/lib/utils/imageSize";
import { createUrlSlug, resolveBlogSlug } from "@/lib/utils/urlHelpers";

export interface PendingImage {
  id: string;
  file: File;
  previewUrl: string;
}

export interface BlogContentContext {
  title?: string;
  slug?: string;
}

export function extractImages(content: string): string[] {
  const regex = /!\[.*?\]\((.*?)\)/g;
  const matches: string[] = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    matches.push(splitImageSize(match[1]).src);
  }
  return matches;
}

export async function processBlogContent(
  content: string,
  pendingImages: PendingImage[],
  context: BlogContentContext,
): Promise<string> {
  let processedContent = content;
  const uploadPromises: Promise<void>[] = [];

  const blobRegex = /!\[.*?\]\((blob:.*?)\)/g;
  let match;

  const matches: { fullMatch: string; url: string }[] = [];
  while ((match = blobRegex.exec(content)) !== null) {
    matches.push({ fullMatch: match[0], url: match[1] });
  }

  const uniqueUrls = Array.from(new Set(matches.map((m) => m.url)));

  for (const url of uniqueUrls) {
    const { src, hash = "" } = splitImageSize(url);
    const pendingImage = pendingImages.find((img) => img.previewUrl === src);
    if (pendingImage) {
      const uploadPromise = (async () => {
        const filename = context.title
          ? `${createUrlSlug(context.title)}-${pendingImage.file.name}`
          : pendingImage.file.name;
        const slug = resolveBlogSlug(context.title || "", context.slug);
        const uploaded = await uploadFile(pendingImage.file, {
          folder: slug ? blogFolder(slug) : undefined,
          filename,
        });

        processedContent = processedContent.split(url).join(uploaded + hash);
      })();
      uploadPromises.push(uploadPromise);
    }
  }

  await Promise.all(uploadPromises);
  return processedContent;
}

export async function deleteOrphanedImages(
  initialContent: string,
  initialImageUrl: string | null | undefined,
  finalContent: string,
  currentImageUrl: string | null | undefined,
): Promise<void> {
  const initialImages = extractImages(initialContent);
  if (initialImageUrl) initialImages.push(initialImageUrl);

  const currentImages = extractImages(finalContent);
  if (currentImageUrl) currentImages.push(currentImageUrl);

  const imagesToDelete = initialImages.filter(
    (url) => !currentImages.includes(url) && isPublicObjectUrl(url),
  );

  if (imagesToDelete.length > 0) {
    await fetch("/api/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls: imagesToDelete }),
    });
  }
}
