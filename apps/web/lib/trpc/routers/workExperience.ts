import { and, desc, eq, ne } from "drizzle-orm";
import { del } from "@/lib/storage/r2";
import { isPublicObjectUrl } from "@/lib/utils/blobUrls";
import { db, workExperiences } from "@/lib/db";
import {
  workExperienceAdminListInput,
  workExperienceCreateInput,
  workExperienceIdInput,
  workExperienceUpdateInput,
} from "@/lib/schemas/workExperience";
import { reorderInput } from "@/lib/schemas/reorder";
import { createTRPCRouter, protectedProcedure } from "../init";
import { querySortedPage, resolveSortDir } from "../listQuery";
import { revalidateContent } from "../revalidate";
import { notFound } from "../notFound";

const SORT_COLUMNS = {
  title: workExperiences.title,
  date: workExperiences.date,
  order: workExperiences.order,
  createdAt: workExperiences.createdAt,
  updatedAt: workExperiences.updatedAt,
} as const;

export const workExperienceRouter = createTRPCRouter({
  adminList: protectedProcedure
    .input(workExperienceAdminListInput)
    .query(async ({ input }) => {
      const sortKey =
        input.sortBy && input.sortBy in SORT_COLUMNS
          ? (input.sortBy as keyof typeof SORT_COLUMNS)
          : "order";
      return querySortedPage({
        table: workExperiences,
        sortCol: SORT_COLUMNS[sortKey],
        sortKey,
        dir: resolveSortDir(
          input.sortBy,
          input.sortOrder,
          sortKey === "order" ? "asc" : "desc",
        ),
        cursor: input.cursor,
        limit: input.limit,
        paginate: false,
      });
    }),

  getById: protectedProcedure
    .input(workExperienceIdInput)
    .query(async ({ input }) => {
      const [item] = await db
        .select()
        .from(workExperiences)
        .where(eq(workExperiences.id, input.id));
      if (!item) notFound("Work experience");
      return item;
    }),

  create: protectedProcedure
    .input(workExperienceCreateInput)
    .mutation(async ({ input }) => {
      let order = input.order;
      if (order === undefined) {
        const [last] = await db
          .select({ order: workExperiences.order })
          .from(workExperiences)
          .orderBy(desc(workExperiences.order))
          .limit(1);
        order = last ? (last.order ?? 0) + 1 : 0;
      }
      const [item] = await db
        .insert(workExperiences)
        .values({ ...input, order })
        .returning();
      revalidateContent();
      return item;
    }),

  update: protectedProcedure
    .input(workExperienceUpdateInput)
    .mutation(async ({ input }) => {
      const { id, ...fields } = input;
      const [item] = await db
        .update(workExperiences)
        .set({ ...fields, updatedAt: new Date() })
        .where(eq(workExperiences.id, id))
        .returning();
      if (!item) notFound("Work experience");
      revalidateContent();
      return item;
    }),

  delete: protectedProcedure
    .input(workExperienceIdInput)
    .mutation(async ({ input }) => {
      const [experience] = await db
        .select()
        .from(workExperiences)
        .where(eq(workExperiences.id, input.id));
      if (!experience) notFound("Work experience");

      const imageUrl = experience.imageSrc;
      let shouldDeleteBlob = false;
      if (imageUrl && isPublicObjectUrl(imageUrl)) {
        const [otherUsage] = await db
          .select({ id: workExperiences.id })
          .from(workExperiences)
          .where(
            and(
              eq(workExperiences.imageSrc, imageUrl),
              ne(workExperiences.id, input.id),
            ),
          )
          .limit(1);
        shouldDeleteBlob = !otherUsage;
      }

      await db.delete(workExperiences).where(eq(workExperiences.id, input.id));
      if (shouldDeleteBlob) {
        del([imageUrl]).catch((err) =>
          console.error("Failed to delete blob:", err),
        );
      }
      revalidateContent();
      return { ok: true };
    }),

  reorder: protectedProcedure
    .input(reorderInput)
    .mutation(async ({ input }) => {
      await Promise.all(
        input.items.map((item) =>
          db
            .update(workExperiences)
            .set({ order: item.order, updatedAt: new Date() })
            .where(eq(workExperiences.id, item.id)),
        ),
      );
      revalidateContent();
      return { ok: true };
    }),
});
