import { TRPCError } from "@trpc/server";
import { eq, inArray } from "drizzle-orm";
import { deleteInBackground } from "@/lib/storage/r2";
import { copyBlogImagesToSlug } from "@/lib/storage/blogImages";
import { BLOG_FOLDER } from "@/lib/storage/paths";
import { extractStorageUrls } from "@/lib/storage/urls";
import { db, blogs } from "@/lib/db";
import { getBlogs } from "@/lib/data/blogs";
import { countBlogsByStatus, queryBlogList } from "@/lib/db/blogQueries";
import { isPreviewSlug, toPreviewSlug } from "@/lib/utils/blogPreview";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import {
  adminBlogListInput,
  blogBulkStatusInput,
  blogCreateInput,
  blogPreviewInput,
  blogPreviewSlugInput,
  blogUpdateInput,
  publicBlogListInput,
} from "@/lib/schemas/blog";
import { idInput } from "@/lib/schemas/id";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../init";
import { revalidateContent } from "../revalidate";
import { preparePublishAt, prepareSlug } from "../blogPrepare";
import { notFound } from "../notFound";

export const blogsRouter = createTRPCRouter({
  list: publicProcedure
    .input(publicBlogListInput)
    .query(({ input }) =>
      getBlogs(input.cursor ?? null, input.limit, input.type ?? "all"),
    ),

  adminList: protectedProcedure
    .input(adminBlogListInput)
    .query(({ input }) =>
      queryBlogList({ ...input, scope: "admin", searchQuery: input.q }),
    ),

  countsByStatus: protectedProcedure.query(() => countBlogsByStatus()),

  getById: protectedProcedure.input(idInput).query(async ({ input }) => {
    const [blog] = await db.select().from(blogs).where(eq(blogs.id, input.id));
    if (!blog) notFound("Blog");
    return blog;
  }),

  create: protectedProcedure
    .input(blogCreateInput)
    .mutation(async ({ input }) => {
      const status = input.status ?? "draft";
      const [blog] = await db
        .insert(blogs)
        .values({
          title: input.title,
          description: input.description,
          blogPost: input.blogPost,
          date: input.date,
          type: input.type,
          imageUrl: input.imageUrl ?? null,
          links: input.links ?? null,
          slug: prepareSlug(input.title, input.slug),
          oldSlugs: input.oldSlugs,
          status,
          publishAt: preparePublishAt(status, input.publishAt),
        })
        .returning();
      revalidateContent();
      return blog;
    }),

  update: protectedProcedure
    .input(blogUpdateInput)
    .mutation(async ({ input }) => {
      const { id, ...fields } = input;
      const [existing] = await db.select().from(blogs).where(eq(blogs.id, id));
      if (!existing) notFound("Blog");

      const changes = {
        ...fields,
        slug:
          fields.slug === undefined
            ? undefined
            : prepareSlug(fields.title ?? existing.title, fields.slug) ||
              undefined,
        publishAt: preparePublishAt(
          fields.status ?? existing.status,
          fields.publishAt !== undefined
            ? fields.publishAt
            : existing.publishAt,
        ),
        updatedAt: new Date(),
      };

      const slug = changes.slug ?? existing.slug;
      const oldSlugs = new Set(changes.oldSlugs ?? existing.oldSlugs);
      if (existing.slug && slug !== existing.slug) oldSlugs.add(existing.slug);
      if (slug) oldSlugs.delete(slug);
      changes.oldSlugs = [...oldSlugs];

      if (changes.slug && changes.slug !== existing.slug) {
        try {
          Object.assign(
            changes,
            await copyBlogImagesToSlug(
              changes.slug,
              changes.imageUrl !== undefined
                ? changes.imageUrl
                : existing.imageUrl,
              changes.blogPost ?? existing.blogPost,
            ),
          );
        } catch (err) {
          console.error("Image migration failed (saving anyway):", err);
        }
      }

      const [blog] = await db
        .update(blogs)
        .set(changes)
        .where(eq(blogs.id, id))
        .returning();
      if (!blog) notFound("Blog");
      // A post may link to files it does not own, so only blog folders are cleaned.
      deleteInBackground(
        extractStorageUrls(existing.imageUrl, existing.blogPost).filter(
          (url) =>
            new URL(url).pathname.startsWith(`/${BLOG_FOLDER}/`) &&
            url !== blog.imageUrl &&
            !blog.blogPost.includes(url),
        ),
      );
      revalidateContent();
      return blog;
    }),

  delete: protectedProcedure.input(idInput).mutation(async ({ input }) => {
    const [blog] = await db
      .delete(blogs)
      .where(eq(blogs.id, input.id))
      .returning();
    if (!blog) notFound("Blog");
    deleteInBackground(extractStorageUrls(blog.imageUrl, blog.blogPost));
    revalidateContent();
    return { ok: true };
  }),

  updateManyStatus: protectedProcedure
    .input(blogBulkStatusInput)
    .mutation(async ({ input }) => {
      const publishAt = preparePublishAt(input.status, input.publishAt);
      const updated = await db
        .update(blogs)
        .set({
          status: input.status,
          publishAt,
          updatedAt: new Date(),
        })
        .where(inArray(blogs.id, input.ids))
        .returning({ id: blogs.id });
      if (updated.length > 0) revalidateContent();
      return { updated: updated.length };
    }),

  createPreview: protectedProcedure
    .input(blogPreviewInput)
    .mutation(async ({ input }) => {
      const baseSlug = resolveBlogSlug(input.title, input.slug);
      const previewSlug = toPreviewSlug(baseSlug);
      const [existing] = await db
        .select({ id: blogs.id })
        .from(blogs)
        .where(eq(blogs.slug, previewSlug));

      const previewData = {
        title: input.title,
        description: input.description,
        imageUrl: input.imageUrl || null,
        blogPost: input.blogPost,
        date: input.date || new Date().toISOString().split("T")[0],
        type: input.type,
        links: input.links || [],
        slug: previewSlug,
        status: "draft" as const,
        publishAt: null,
        updatedAt: new Date(),
      };

      if (existing) {
        await db
          .update(blogs)
          .set(previewData)
          .where(eq(blogs.id, existing.id));
      } else {
        await db.insert(blogs).values(previewData);
      }

      return { slug: previewSlug };
    }),

  deletePreview: protectedProcedure
    .input(blogPreviewSlugInput)
    .mutation(async ({ input }) => {
      if (!isPreviewSlug(input.slug)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid preview slug",
        });
      }
      // A preview shares its images with the post and the open editor, so only the row goes.
      await db.delete(blogs).where(eq(blogs.slug, input.slug));
    }),
});
