import { blogFolder } from "@/lib/storage/paths";
import { uploadFile } from "@/lib/storage/uploadFile";
import { splitImageSize } from "@/lib/utils/imageSize";
import { createUrlSlug, resolveBlogSlug } from "@/lib/utils/urlHelpers";

export interface PendingImage {
  file: File;
  previewUrl: string;
}

export interface BlogContentContext {
  title?: string;
  slug?: string;
}

export async function processBlogContent(
  content: string,
  pendingImages: PendingImage[],
  context: BlogContentContext,
): Promise<string> {
  let processedContent = content;
  const uploadPromises: Promise<void>[] = [];

  const blobRegex = /!\[.*?\]\((blob:.*?)\)/g;
  const uniqueUrls = new Set(
    Array.from(content.matchAll(blobRegex), (match) => match[1]),
  );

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
