import { eq } from "drizzle-orm";
import { db, certifications } from "@/lib/db";
import { getCertifications } from "@/lib/data/certifications";
import { deleteCertificationBlobs } from "@/lib/utils/certificationBlobs";
import {
  certificationAdminListInput,
  certificationCreateInput,
  certificationIdInput,
  certificationUpdateInput,
} from "@/lib/schemas/certification";
import { cursorListInput } from "@/lib/schemas/cursor";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../init";
import { querySortedPage, resolveSortDir } from "../listQuery";
import { revalidateContent } from "../revalidate";
import { notFound } from "../notFound";

const SORT_COLUMNS = {
  title: certifications.title,
  issuer: certifications.issuer,
  date: certifications.date,
  createdAt: certifications.createdAt,
  updatedAt: certifications.updatedAt,
} as const;

export const certificationsRouter = createTRPCRouter({
  list: publicProcedure.input(cursorListInput).query(async ({ input }) => {
    const result = await getCertifications(input.cursor ?? null, input.limit);
    return { items: result.data, pagination: result.pagination };
  }),

  adminList: protectedProcedure
    .input(certificationAdminListInput)
    .query(async ({ input }) => {
      const sortKey =
        input.sortBy && input.sortBy in SORT_COLUMNS
          ? (input.sortBy as keyof typeof SORT_COLUMNS)
          : "date";
      return querySortedPage({
        table: certifications,
        sortCol: SORT_COLUMNS[sortKey],
        sortKey,
        dir: resolveSortDir(input.sortBy, input.sortOrder, "desc"),
        cursor: input.cursor,
        limit: input.limit,
      });
    }),

  getById: protectedProcedure
    .input(certificationIdInput)
    .query(async ({ input }) => {
      const [item] = await db
        .select()
        .from(certifications)
        .where(eq(certifications.id, input.id));
      if (!item) notFound("Certification");
      return item;
    }),

  create: protectedProcedure
    .input(certificationCreateInput)
    .mutation(async ({ input }) => {
      const [item] = await db.insert(certifications).values(input).returning();
      revalidateContent();
      return item;
    }),

  update: protectedProcedure
    .input(certificationUpdateInput)
    .mutation(async ({ input }) => {
      const { id, ...fields } = input;
      const [item] = await db
        .update(certifications)
        .set({ ...fields, updatedAt: new Date() })
        .where(eq(certifications.id, id))
        .returning();
      if (!item) notFound("Certification");
      revalidateContent();
      return item;
    }),

  delete: protectedProcedure
    .input(certificationIdInput)
    .mutation(async ({ input }) => {
      const [item] = await db
        .select()
        .from(certifications)
        .where(eq(certifications.id, input.id));
      if (!item) notFound("Certification");
      await db.delete(certifications).where(eq(certifications.id, input.id));
      deleteCertificationBlobs(input.id, item.link).catch((err) =>
        console.error("Failed to delete certification blobs:", err),
      );
      revalidateContent();
      return { ok: true };
    }),
});
