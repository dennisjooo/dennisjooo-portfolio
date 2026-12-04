import { TRPCError } from "@trpc/server";
import { createUrlSlug } from "@/lib/utils/urlHelpers";
import type { BlogStatus } from "@/lib/types/blog";

export function coercePublishAt(
  value: string | Date | null | undefined,
): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  return value instanceof Date ? value : new Date(value);
}

export function prepareBlogFields(input: {
  title?: string;
  slug?: string;
  status?: BlogStatus;
  publishAt?: string | Date | null;
}) {
  const publishAt = coercePublishAt(input.publishAt);
  const status = input.status;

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
  }

  return {
    slug: input.slug || (input.title ? createUrlSlug(input.title) : undefined),
    publishAt: status && status !== "scheduled" ? null : publishAt,
  };
}
