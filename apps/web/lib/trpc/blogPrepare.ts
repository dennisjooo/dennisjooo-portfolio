import { TRPCError } from "@trpc/server";
import { isPreviewSlug } from "@/lib/utils/blogPreview";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import type { BlogStatus } from "@/lib/types/blog";

function coercePublishAt(
  value: string | Date | null | undefined,
): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  return value instanceof Date ? value : new Date(value);
}

/** The preview suffix marks throwaway rows, so a real post cannot use it. */
export function prepareSlug(title: string, slug?: string): string {
  const resolved = resolveBlogSlug(title, slug);
  if (isPreviewSlug(resolved)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Slugs cannot end in -preview",
    });
  }
  return resolved;
}

export function preparePublishAt(
  status: BlogStatus,
  value: string | Date | null | undefined,
): Date | null {
  const publishAt = coercePublishAt(value);

  if (status === "scheduled") {
    if (!publishAt) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "publishAt is required for scheduled posts",
      });
    }
    if (publishAt <= new Date()) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "publishAt must be a future date",
      });
    }
    return publishAt;
  }

  return null;
}
