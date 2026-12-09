import { eq } from "drizzle-orm";
import { db, contacts } from "@/lib/db";
import { queryAll } from "@/lib/db/paginate";
import { contactsOrderBy } from "@/lib/db/siteQueries";
import { reorderRows } from "@/lib/db/reorder";
import { contactCreateInput, contactUpdateInput } from "@/lib/schemas/contact";
import { cursorListInput } from "@/lib/schemas/cursor";
import { idInput } from "@/lib/schemas/id";
import { reorderInput } from "@/lib/schemas/reorder";
import { createTRPCRouter, protectedProcedure } from "../init";
import { revalidateContent } from "../revalidate";
import { notFound } from "../notFound";

const SORT_COLUMNS = {
  label: contacts.label,
  order: contacts.order,
  createdAt: contacts.createdAt,
  updatedAt: contacts.updatedAt,
};

export const contactsRouter = createTRPCRouter({
  adminList: protectedProcedure.input(cursorListInput).query(({ input }) =>
    queryAll({
      table: contacts,
      columns: SORT_COLUMNS,
      defaultOrder: contactsOrderBy(),
      input,
    }),
  ),

  getById: protectedProcedure.input(idInput).query(async ({ input }) => {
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

  delete: protectedProcedure.input(idInput).mutation(async ({ input }) => {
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
      await reorderRows(contacts, input.items);
      revalidateContent();
      return { ok: true };
    }),
});
