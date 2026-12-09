import {
  and,
  asc,
  count,
  desc,
  sql,
  type AnyColumn,
  type SQL,
} from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { PaginationResult } from "@/lib/types/pagination";
import { db } from "./index";

type Direction = "asc" | "desc";

type SortInput = {
  sortBy?: string | null;
  sortOrder?: Direction | null;
};

type SortableQuery<T> = {
  table: T;
  columns: Record<string, AnyColumn>;
  defaultSort: { key: string; dir: Direction };
  input?: SortInput;
};

type SortableTable = PgTable & { id: AnyColumn; $inferSelect: object };

function resolveSort({ columns, defaultSort, input }: SortableQuery<unknown>) {
  const key =
    input?.sortBy && Object.hasOwn(columns, input.sortBy)
      ? input.sortBy
      : defaultSort.key;
  const dir: Direction = input?.sortBy
    ? (input.sortOrder ?? "desc")
    : defaultSort.dir;
  return { key, dir, column: columns[key] };
}

function decodeCursor(cursor: string): { v: unknown; id: string } | null {
  try {
    const parsed = JSON.parse(Buffer.from(cursor, "base64url").toString());
    return typeof parsed?.id === "string" && parsed.v != null ? parsed : null;
  } catch {
    return null;
  }
}

function encodeCursor(row: Record<string, unknown>, key: string): string {
  const raw = row[key];
  const v = raw instanceof Date ? raw.toISOString() : raw;
  return Buffer.from(JSON.stringify({ v, id: row.id })).toString("base64url");
}

export async function queryPage<T extends SortableTable>(
  query: SortableQuery<T> & {
    where?: SQL;
    cursor?: string | null;
    limit: number;
  },
): Promise<{ items: T["$inferSelect"][]; pagination: PaginationResult }> {
  const { table, where, limit } = query;
  const { key, dir, column } = resolveSort(query);
  const order = dir === "asc" ? asc : desc;
  const cursor = query.cursor ? decodeCursor(query.cursor) : null;
  const after = cursor
    ? sql`(${column}, ${table.id}) ${sql.raw(dir === "asc" ? ">" : "<")} (${cursor.v}, ${cursor.id})`
    : undefined;
  const from: PgTable = table;

  const [rows, [total]] = await Promise.all([
    db
      .select()
      .from(from)
      .where(and(where, after))
      .orderBy(order(column), order(table.id))
      .limit(limit + 1),
    db.select({ count: count() }).from(from).where(where),
  ]);

  const items = rows.slice(0, limit) as T["$inferSelect"][];
  const hasMore = rows.length > limit;
  const last = items.at(-1) as Record<string, unknown> | undefined;
  return {
    items,
    pagination: {
      total: total?.count ?? 0,
      limit,
      hasMore,
      nextCursor: hasMore && last ? encodeCursor(last, key) : null,
    },
  };
}

/** Unsorted, rows come in `defaultOrder`: the public order, which dragging rewrites. */
export async function queryAll<T extends SortableTable>({
  table,
  columns,
  defaultOrder,
  input,
}: {
  table: T;
  columns: Record<string, AnyColumn>;
  defaultOrder: readonly SQL[];
  input?: SortInput;
}): Promise<{ items: T["$inferSelect"][]; pagination: PaginationResult }> {
  const key = input?.sortBy;
  const column = key && Object.hasOwn(columns, key) ? columns[key] : null;
  const order = input?.sortOrder === "asc" ? asc : desc;
  const from: PgTable = table;
  const rows = await db
    .select()
    .from(from)
    .orderBy(...(column ? [order(column), order(table.id)] : defaultOrder));
  return {
    items: rows as T["$inferSelect"][],
    pagination: {
      total: rows.length,
      limit: rows.length,
      hasMore: false,
      nextCursor: null,
    },
  };
}
