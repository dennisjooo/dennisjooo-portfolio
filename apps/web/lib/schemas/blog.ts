import { z } from "zod";
import { BLOG_STATUSES, BLOG_TYPES } from "@/lib/types/blog";
import { createUrlSlug } from "@/lib/utils/urlHelpers";
import { cursorListInput } from "./cursor";

export const blogTypeSchema = z.enum(BLOG_TYPES);
export const blogStatusSchema = z.enum(BLOG_STATUSES);

export const blogLinkSchema = z.object({
  text: z.string(),
  url: z.string(),
});

export const publishAtSchema = z.date().nullable();

export const publicBlogListInput = cursorListInput.extend({
  type: z.enum(["project", "blog", "all"]).optional(),
});

export const adminBlogListInput = cursorListInput.extend({
  q: z.string().optional(),
  type: blogTypeSchema.optional(),
  status: blogStatusSchema.optional(),
});

export const blogCreateInput = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  blogPost: z.string().default(""),
  date: z.string().min(1),
  type: blogTypeSchema,
  imageUrl: z.string().nullable().optional(),
  links: z.array(blogLinkSchema).nullable().optional(),
  slug: z.string().optional(),
  oldSlugs: z
    .array(z.string())
    .transform((slugs) => slugs.map(createUrlSlug).filter(Boolean))
    .optional(),
  status: blogStatusSchema.optional(),
  publishAt: publishAtSchema.optional(),
});

export const blogUpdateInput = blogCreateInput.partial().extend({
  id: z.string().uuid(),
});

export const blogPreviewInput = z.object({
  title: z.string().min(1),
  description: z.string(),
  imageUrl: z.string().nullable().optional(),
  blogPost: z.string(),
  date: z.string().optional(),
  type: blogTypeSchema,
  links: z.array(blogLinkSchema).nullable().optional(),
  slug: z.string().optional(),
});

export const blogPreviewSlugInput = z.object({
  slug: z.string().min(1),
});

export const blogBulkStatusInput = z.object({
  ids: z.array(z.string().uuid()).min(1),
  status: blogStatusSchema,
  publishAt: publishAtSchema.optional(),
});
