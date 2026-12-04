import { TRPCError } from "@trpc/server";
import { eq, inArray } from "drizzle-orm";
import { deleteInBackground } from "@/lib/storage/r2";
import {
  copyBlogImagesToSlug,
  previewOnlyImageUrls,
} from "@/lib/storage/blogImages";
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
import { prepareBlogFields } from "../blogPrepare";
import { notFound } from "../notFound";

async function deletePreviewBySlug(slug: string) {
  if (!isPreviewSlug(slug)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Invalid preview slug",
    });
  }

  const [preview] = await db.select().from(blogs).where(eq(blogs.slug, slug));
  if (!preview) return { message: "No preview to delete" };

  const images = await previewOnlyImageUrls({ ...preview, slug });
  await db.delete(blogs).where(eq(blogs.id, preview.id));
  deleteInBackground(images);
  return { message: "Preview deleted" };
}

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
      const prepared = prepareBlogFields({
        title: input.title,
        slug: input.slug,
        status: input.status ?? "draft",
        publishAt: input.publishAt,
      });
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
          slug: prepared.slug,
          status: input.status ?? "draft",
          publishAt: prepared.publishAt ?? null,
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

      const prepared = prepareBlogFields({
        title: fields.title ?? existing.title,
        slug: fields.slug,
        status: fields.status ?? existing.status,
        publishAt:
          fields.publishAt !== undefined
            ? fields.publishAt
            : existing.publishAt,
      });

      const updateData: Record<string, unknown> = { updatedAt: new Date() };
      if (fields.title !== undefined) updateData.title = fields.title;
      if (fields.description !== undefined)
        updateData.description = fields.description;
      if (fields.blogPost !== undefined) updateData.blogPost = fields.blogPost;
      if (fields.date !== undefined) updateData.date = fields.date;
      if (fields.type !== undefined) updateData.type = fields.type;
      if (fields.imageUrl !== undefined) updateData.imageUrl = fields.imageUrl;
      if (fields.links !== undefined) updateData.links = fields.links;
      if (fields.status !== undefined) updateData.status = fields.status;
      if (prepared.slug) updateData.slug = prepared.slug;
      if (prepared.publishAt !== undefined)
        updateData.publishAt = prepared.publishAt;

      const newSlug = (updateData.slug as string | undefined) || existing.slug;
      let movedFrom: string[] = [];
      if (newSlug && newSlug !== existing.slug) {
        try {
          const moved = await copyBlogImagesToSlug(
            newSlug,
            (updateData.imageUrl as string | undefined) ?? existing.imageUrl,
            (updateData.blogPost as string | undefined) ?? existing.blogPost,
          );
          if (moved.oldUrls.length > 0) {
            updateData.imageUrl = moved.imageUrl;
            updateData.blogPost = moved.blogPost;
            movedFrom = moved.oldUrls;
          }
        } catch (err) {
          console.error("Image migration failed (saving anyway):", err);
        }
      }

      const [blog] = await db
        .update(blogs)
        .set(updateData)
        .where(eq(blogs.id, id))
        .returning();
      if (!blog) notFound("Blog");
      deleteInBackground(movedFrom);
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
      const prepared = prepareBlogFields({
        status: input.status,
        publishAt: input.publishAt,
      });
      const updated = await db
        .update(blogs)
        .set({
          status: input.status,
          publishAt: prepared.publishAt ?? null,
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
        description: input.description || "",
        imageUrl: input.imageUrl || null,
        blogPost: input.blogPost || "",
        date: input.date || new Date().toISOString().split("T")[0],
        type: input.type || ("blog" as const),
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
      return deletePreviewBySlug(input.slug);
    }),
});
