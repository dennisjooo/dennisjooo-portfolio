import { db } from "@/lib/db";
import { and, asc, count, desc, type AnyColumn } from "drizzle-orm";
import { keysetWhere, sliceCursorPage } from "@/lib/api/cursor";
import type { PaginationResult } from "@/lib/types/pagination";

export function resolveSortDir(
  sortBy: string | null | undefined,
  sortOrder: "asc" | "desc" | null | undefined,
  fallback: "asc" | "desc",
): "asc" | "desc" {
  if (!sortBy) return fallback;
  return sortOrder === "asc" ? "asc" : "desc";
}

export async function querySortedPage({
  table,
  sortCol,
  sortKey,
  dir,
  cursor,
  limit,
  paginate = true,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: any;
  sortCol: AnyColumn;
  sortKey: string;
  dir: "asc" | "desc";
  cursor?: string | null;
  limit: number;
  paginate?: boolean;
}): Promise<{ items: unknown[]; pagination: PaginationResult }> {
  const fn = dir === "asc" ? asc : desc;

  if (!paginate) {
    const rows = await db
      .select()
      .from(table)
      .orderBy(fn(sortCol), fn(table.id));
    return {
      items: rows,
      pagination: {
        total: rows.length,
        limit: rows.length,
        hasMore: false,
        nextCursor: null,
      },
    };
  }

  const [rows, totalResult] = await Promise.all([
    db
      .select()
      .from(table)
      .where(and(keysetWhere(sortCol, table.id, dir, cursor ?? null)))
      .orderBy(fn(sortCol), fn(table.id))
      .limit(limit + 1),
    db.select({ count: count() }).from(table),
  ]);

  const page = sliceCursorPage(
    rows as Record<string, unknown>[],
    limit,
    sortKey,
  );

  return {
    items: page.rows,
    pagination: {
      total: totalResult[0]?.count ?? 0,
      limit,
      hasMore: page.hasMore,
      nextCursor: page.nextCursor,
    },
  };
}
