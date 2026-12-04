import { sql } from "drizzle-orm";
import type { NeonHttpDatabase } from "drizzle-orm/neon-http";
import type * as schema from "@/lib/db/schema";

export type ShotIndexEntry = {
  id: string;
  title: string;
  place: string;
  notes: string;
  takenAt: string;
};

/** Public shots, newest first, for search, the sitemap and llms.txt. */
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
      SELECT id, title, place, notes, taken_at FROM shot_log.shots
      WHERE record_status = 'Active'
      ORDER BY taken_at DESC, id DESC
    `);
    return rows.map(({ taken_at, notes, ...shot }) => ({
      ...shot,
      notes: notes ?? "",
      takenAt: new Date(taken_at).toISOString(),
    }));
  } catch (error) {
    console.error("Failed to list shots", error);
    return [];
  }
}
