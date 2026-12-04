import { isUrlOnOrigin } from "@/config/image-hosts";
import type { FieldIssue } from "@/server/trpc/errors";

export function blobUrlFieldIssues(
  publicOrigin: string,
  urls: { imageUrl: string; thumbUrl: string },
): FieldIssue[] {
  const issues: FieldIssue[] = [];
  if (!isUrlOnOrigin(urls.imageUrl, publicOrigin)) {
    issues.push({
      path: "imageUrl",
      message: "Use a photo uploaded through this form.",
    });
  }
  if (!isUrlOnOrigin(urls.thumbUrl, publicOrigin)) {
    issues.push({
      path: "thumbUrl",
      message: "Use a photo uploaded through this form.",
    });
  }
  return issues;
}
