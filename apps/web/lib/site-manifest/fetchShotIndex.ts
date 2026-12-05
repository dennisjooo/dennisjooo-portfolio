import { sql } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import { rel } from "@/data-access/schema";
import type * as schema from "@/lib/db/schema";

export type ShotIndexEntry = {
  id: string;
  title: string;
  place: string;
  notes: string;
  takenAt: string;
};

function isMissingTable(error: unknown): boolean {
  const cause = error instanceof Error ? (error.cause ?? error) : error;
  return (cause as { code?: string } | null)?.code === "42P01";
}

export async function fetchShotIndex(
  db: NeonHttpDatabase<typeof schema>,
): Promise<ShotIndexEntry[]> {
  try {
    const { rows } = await db.execute<{
      id: string;
      title: string;
      place: string;
      notes: string | null;
      taken_at: string;
    }>(sql`
      SELECT id, title, place, notes, taken_at FROM ${sql.raw(rel("shots"))}
      WHERE record_status = 'Active'
      ORDER BY taken_at DESC, id DESC
    `);
    return rows.map(({ taken_at, notes, ...shot }) => ({
      ...shot,
      notes: notes ?? "",
      takenAt: new Date(taken_at).toISOString(),
    }));
  } catch (error) {
    // The shot tables are created on the first shot query, so a fresh database has none.
    if (isMissingTable(error)) return [];
    throw error;
  }
}
