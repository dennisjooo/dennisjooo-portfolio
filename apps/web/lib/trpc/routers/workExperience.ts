import { and, desc, eq, ne } from "drizzle-orm";
import { db, workExperiences } from "@/lib/db";
import { queryAll } from "@/lib/db/paginate";
import { reorderRows } from "@/lib/db/reorder";
import { deleteInBackground } from "@/lib/storage/r2";
import { isPublicObjectUrl } from "@/lib/storage/urls";
import { cursorListInput } from "@/lib/schemas/cursor";
import { idInput } from "@/lib/schemas/id";
import { reorderInput } from "@/lib/schemas/reorder";
import {
  workExperienceCreateInput,
  workExperienceUpdateInput,
} from "@/lib/schemas/workExperience";
import { createTRPCRouter, protectedProcedure } from "../init";
import { revalidateContent } from "../revalidate";
import { notFound } from "../notFound";

const SORT_COLUMNS = {
  title: workExperiences.title,
  date: workExperiences.date,
  order: workExperiences.order,
  createdAt: workExperiences.createdAt,
  updatedAt: workExperiences.updatedAt,
};

export const workExperienceRouter = createTRPCRouter({
  adminList: protectedProcedure.input(cursorListInput).query(({ input }) =>
    queryAll({
      table: workExperiences,
      columns: SORT_COLUMNS,
      defaultSort: { key: "order", dir: "asc" },
      input,
    }),
  ),

  getById: protectedProcedure.input(idInput).query(async ({ input }) => {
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

  delete: protectedProcedure.input(idInput).mutation(async ({ input }) => {
    const [experience] = await db
      .select()
      .from(workExperiences)
      .where(eq(workExperiences.id, input.id));
    if (!experience) notFound("Work experience");

    const imageUrl = experience.imageSrc;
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

    await db.delete(workExperiences).where(eq(workExperiences.id, input.id));
    if (!otherUsage && isPublicObjectUrl(imageUrl)) {
      deleteInBackground([imageUrl]);
    }
    revalidateContent();
    return { ok: true };
  }),

  reorder: protectedProcedure
    .input(reorderInput)
    .mutation(async ({ input }) => {
      await reorderRows(workExperiences, input.items);
      revalidateContent();
      return { ok: true };
    }),
});
