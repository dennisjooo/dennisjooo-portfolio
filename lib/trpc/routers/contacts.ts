import { eq } from "drizzle-orm";
import { db, contacts } from "@/lib/db";
import {
  contactAdminListInput,
  contactCreateInput,
  contactIdInput,
  contactUpdateInput,
} from "@/lib/schemas/contact";
import { reorderInput } from "@/lib/schemas/reorder";
import { createTRPCRouter, protectedProcedure } from "../init";
import { querySortedPage, resolveSortDir } from "../listQuery";
import { revalidateContent } from "../revalidate";
import { notFound } from "../notFound";

const SORT_COLUMNS = {
  label: contacts.label,
  order: contacts.order,
  createdAt: contacts.createdAt,
  updatedAt: contacts.updatedAt,
} as const;

export const contactsRouter = createTRPCRouter({
  adminList: protectedProcedure
    .input(contactAdminListInput)
    .query(async ({ input }) => {
      const sortKey =
        input.sortBy && input.sortBy in SORT_COLUMNS
          ? (input.sortBy as keyof typeof SORT_COLUMNS)
          : "order";
      return querySortedPage({
        table: contacts,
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

  getById: protectedProcedure.input(contactIdInput).query(async ({ input }) => {
    const [item] = await db
      .select()
      .from(contacts)
      .where(eq(contacts.id, input.id));
    if (!item) notFound("Contact");
    return item;
  }),

  create: protectedProcedure
    .input(contactCreateInput)
    .mutation(async ({ input }) => {
      const [item] = await db.insert(contacts).values(input).returning();
      revalidateContent();
      return item;
    }),

  update: protectedProcedure
    .input(contactUpdateInput)
    .mutation(async ({ input }) => {
      const { id, ...fields } = input;
      const [item] = await db
        .update(contacts)
        .set({ ...fields, updatedAt: new Date() })
        .where(eq(contacts.id, id))
        .returning();
      if (!item) notFound("Contact");
      revalidateContent();
      return item;
    }),

  delete: protectedProcedure
    .input(contactIdInput)
    .mutation(async ({ input }) => {
      const result = await db
        .delete(contacts)
        .where(eq(contacts.id, input.id))
        .returning();
      if (!result[0]) notFound("Contact");
      revalidateContent();
      return { ok: true };
    }),

  reorder: protectedProcedure
    .input(reorderInput)
    .mutation(async ({ input }) => {
      await Promise.all(
        input.items.map((item) =>
          db
            .update(contacts)
            .set({ order: item.order, updatedAt: new Date() })
            .where(eq(contacts.id, item.id)),
        ),
      );
      revalidateContent();
      return { ok: true };
    }),
});
