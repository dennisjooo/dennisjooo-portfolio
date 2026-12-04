import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { del } from "@/lib/storage/r2";
import { db, blogs } from "@/lib/db";
import { getBlogs } from "@/lib/data/blogs";
import { queryBlogList } from "@/lib/db/blogQueries";
import { getPreviewExclusiveBlobUrls } from "@/lib/api/blogHelpers";
import { isPreviewSlug, toPreviewSlug } from "@/lib/db/blogPreview";
import { migrateAllBlogImages } from "@/lib/utils/blobMigration";
import { extractBlobUrls } from "@/lib/utils/blobUrls";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import {
  adminBlogListInput,
  blogBulkStatusInput,
  blogCreateInput,
  blogIdInput,
  blogIdsInput,
  blogPreviewInput,
  blogPreviewSlugInput,
  blogUpdateInput,
  publicBlogListInput,
} from "@/lib/schemas/blog";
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

  const imagesToDelete = await getPreviewExclusiveBlobUrls(
    preview.imageUrl,
    preview.blogPost,
    slug,
  );

  await db.delete(blogs).where(eq(blogs.id, preview.id));

  if (imagesToDelete.length > 0) {
    del(imagesToDelete).catch((err) =>
      console.error("Failed to delete preview blobs:", err),
    );
  }

  return { message: "Preview deleted" };
}

export const blogsRouter = createTRPCRouter({
  list: publicProcedure.input(publicBlogListInput).query(async ({ input }) => {
    const result = await getBlogs(
      input.cursor ?? null,
      input.limit,
      input.type ?? "all",
    );
    return { items: result.data, pagination: result.pagination };
  }),

  adminList: protectedProcedure
    .input(adminBlogListInput)
    .query(async ({ input }) => {
      const { rows, total, hasMore, nextCursor } = await queryBlogList({
        limit: input.limit,
        cursor: input.cursor,
        type: input.type,
        status: input.status,
        searchQuery: input.q,
        sortBy: input.sortBy,
        sortOrder: input.sortOrder ?? "desc",
        visibility: input.status ? "admin-status" : "admin-all",
        isAuthenticated: true,
      });
      return {
        items: rows,
        pagination: {
          total,
          limit: input.limit,
          hasMore,
          nextCursor,
        },
      };
    }),

  countsByStatus: protectedProcedure.query(async () => {
    const statuses = ["draft", "scheduled", "published"] as const;
    const results = await Promise.all(
      statuses.map(async (status) => {
        const { total } = await queryBlogList({
          limit: 1,
          status,
          visibility: "admin-status",
          isAuthenticated: true,
        });
        return [status, total] as const;
      }),
    );
    return Object.fromEntries(results) as Record<
      (typeof statuses)[number],
      number
    >;
  }),

  getById: protectedProcedure.input(blogIdInput).query(async ({ input }) => {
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
      if (newSlug && newSlug !== existing.slug) {
        const currentImageUrl =
          (updateData.imageUrl as string | undefined) ?? existing.imageUrl;
        const currentBlogPost =
          (updateData.blogPost as string | undefined) ?? existing.blogPost;
        try {
          const migrated = await migrateAllBlogImages(
            newSlug,
            currentImageUrl,
            currentBlogPost,
          );
          if (migrated.migrated > 0) {
            updateData.imageUrl = migrated.imageUrl;
            updateData.blogPost = migrated.blogPost;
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
      revalidateContent();
      return blog;
    }),

  delete: protectedProcedure.input(blogIdInput).mutation(async ({ input }) => {
    const [blog] = await db.select().from(blogs).where(eq(blogs.id, input.id));
    if (!blog) notFound("Blog");

    const imagesToDelete = extractBlobUrls(blog.imageUrl, blog.blogPost);
    await db.delete(blogs).where(eq(blogs.id, input.id));
    if (imagesToDelete.length > 0) {
      del(imagesToDelete).catch((err) =>
        console.error("Failed to delete blobs:", err),
      );
    }
    revalidateContent();
    return { ok: true };
  }),

  deleteMany: protectedProcedure
    .input(blogIdsInput)
    .mutation(async ({ input }) => {
      let deleted = 0;
      for (const id of input.ids) {
        const [blog] = await db.select().from(blogs).where(eq(blogs.id, id));
        if (!blog) continue;
        const imagesToDelete = extractBlobUrls(blog.imageUrl, blog.blogPost);
        await db.delete(blogs).where(eq(blogs.id, id));
        if (imagesToDelete.length > 0) {
          del(imagesToDelete).catch((err) =>
            console.error("Failed to delete blobs:", err),
          );
        }
        deleted += 1;
      }
      if (deleted > 0) revalidateContent();
      return { deleted };
    }),

  updateManyStatus: protectedProcedure
    .input(blogBulkStatusInput)
    .mutation(async ({ input }) => {
      const prepared = prepareBlogFields({
        status: input.status,
        publishAt: input.publishAt,
      });
      let updated = 0;
      for (const id of input.ids) {
        const [item] = await db
          .update(blogs)
          .set({
            status: input.status,
            publishAt: prepared.publishAt ?? null,
            updatedAt: new Date(),
          })
          .where(eq(blogs.id, id))
          .returning();
        if (item) updated += 1;
      }
      if (updated > 0) revalidateContent();
      return { updated };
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
