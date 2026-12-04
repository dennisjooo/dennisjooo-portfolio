import { eq } from "drizzle-orm";
import { db } from "./index";
import type { contacts, workExperiences } from "./schema";

export async function reorderRows(
  table: typeof contacts | typeof workExperiences,
  items: { id: string; order: number }[],
) {
  await Promise.all(
    items.map((item) =>
      db
        .update(table)
        .set({ order: item.order, updatedAt: new Date() })
        .where(eq(table.id, item.id)),
    ),
  );
}
