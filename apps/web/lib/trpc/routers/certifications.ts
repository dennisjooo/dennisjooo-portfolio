import { and, eq, ne } from "drizzle-orm";
import { db, certifications } from "@/lib/db";
import { queryPage } from "@/lib/db/paginate";
import { getCertifications } from "@/lib/data/certifications";
import { deleteInBackground, list } from "@/lib/storage/r2";
import { CERTIFICATIONS_FOLDER } from "@/lib/storage/paths";
import { isPublicObjectUrl } from "@/lib/storage/urls";
import {
  certificationCreateInput,
  certificationUpdateInput,
} from "@/lib/schemas/certification";
import { cursorListInput } from "@/lib/schemas/cursor";
import { idInput } from "@/lib/schemas/id";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "../init";
import { revalidateContent } from "../revalidate";
import { notFound } from "../notFound";

async function legacyFolderUrls(id: string) {
  const { blobs } = await list({ prefix: `${CERTIFICATIONS_FOLDER}/${id}/` });
  return blobs.map((blob) => blob.url);
}

const SORT_COLUMNS = {
  title: certifications.title,
  issuer: certifications.issuer,
  date: certifications.date,
  createdAt: certifications.createdAt,
  updatedAt: certifications.updatedAt,
};

export const certificationsRouter = createTRPCRouter({
  list: publicProcedure
    .input(cursorListInput)
    .query(({ input }) => getCertifications(input.cursor ?? null, input.limit)),

  adminList: protectedProcedure.input(cursorListInput).query(({ input }) =>
    queryPage({
      table: certifications,
      columns: SORT_COLUMNS,
      defaultSort: { key: "date", dir: "desc" },
      input,
      cursor: input.cursor,
      limit: input.limit,
    }),
  ),

  getById: protectedProcedure.input(idInput).query(async ({ input }) => {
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

  delete: protectedProcedure.input(idInput).mutation(async ({ input }) => {
    const [item] = await db
      .select()
      .from(certifications)
      .where(eq(certifications.id, input.id));
    if (!item) notFound("Certification");
    // Identical uploads share one object, so another record may still use it.
    const [otherUsage] = await db
      .select({ id: certifications.id })
      .from(certifications)
      .where(
        and(
          eq(certifications.link, item.link),
          ne(certifications.id, input.id),
        ),
      )
      .limit(1);
    await db.delete(certifications).where(eq(certifications.id, input.id));
    // Listing is part of the cleanup, so it must not fail the delete either.
    const urls = await legacyFolderUrls(input.id).catch((err): string[] => {
      console.error("Failed to list certification objects:", err);
      return [];
    });
    if (!otherUsage && isPublicObjectUrl(item.link)) urls.push(item.link);
    deleteInBackground(urls);
    revalidateContent();
    return { ok: true };
  }),
});
