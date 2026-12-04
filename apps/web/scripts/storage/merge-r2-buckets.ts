/**
 * Moves shot media, and the profile photo, into the portfolio bucket under
 * prefixes, then points the database at the copies. Source objects are never
 * deleted, and running it again only picks up what is still unmoved.
 *
 *   pnpm storage:merge            dry run, changes nothing
 *   pnpm storage:merge --apply    copy objects, then rewrite URLs
 *   pnpm storage:merge --verify   check every stored storage URL loads
 *
 * Reads DATABASE_URL and the R2_* variables from .env.local.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import * as dotenv from "dotenv";
import pg from "pg";
import { copy, r2Config } from "../../lib/storage/r2";
import {
  profileMove,
  shotMove,
  type StorageMove,
} from "../../server/upload/storage-moves";

dotenv.config({ path: ".env.local", quiet: true });

type RowChange = {
  table: string;
  column: string;
  id: string;
  move: StorageMove;
};

const STORAGE_URL =
  /https?:\/\/[^\s"')\]]+\.(?:r2\.dev|blob\.vercel-storage\.com)\/[^\s"')\]]*/g;

const shots = "shot_log.shots";

const PORTFOLIO_COLUMNS = [
  ["public.blogs", "image_url"],
  ["public.blogs", "blog_post"],
  ["public.certifications", "link"],
  ["public.work_experiences", "image_src"],
  ["public.site_config", "profile_image_url"],
] as const;

async function readValues(db: pg.Client) {
  const columns = [
    ...PORTFOLIO_COLUMNS,
    [shots, "image_url"],
    [shots, "thumb_url"],
  ] as const;
  const values: {
    table: string;
    column: string;
    id: string;
    value: string;
  }[] = [];
  for (const [table, column] of columns) {
    const result = await db.query<{ id: string; value: string }>(
      `SELECT id::text AS id, ${column} AS value FROM ${table}
       WHERE ${column} IS NOT NULL`,
    );
    values.push(...result.rows.map((row) => ({ table, column, ...row })));
  }
  return values;
}

type Values = Awaited<ReturnType<typeof readValues>>;

function planChanges(values: Values, origin: string): RowChange[] {
  return values.flatMap(({ table, column, id, value }) => {
    const move =
      table === shots
        ? shotMove(value, origin)
        : column === "profile_image_url"
          ? profileMove(value, origin)
          : null;
    return move ? [{ table, column, id, move }] : [];
  });
}

async function size(url: string): Promise<string | null> {
  const response = await fetch(url, { method: "HEAD", cache: "no-store" });
  return response.ok ? response.headers.get("content-length") : null;
}

async function verify(values: Values, origin: string) {
  const urls = new Set(
    values.flatMap(({ value }) => value.match(STORAGE_URL) ?? []),
  );
  const elsewhere = [...urls].filter((url) => new URL(url).origin !== origin);
  const missing: string[] = [];
  for (const url of urls) {
    if ((await size(url)) === null) missing.push(url);
  }
  const unmoved = planChanges(values, origin);
  console.log(`Storage URLs checked: ${urls.size}`);
  console.log(`Not loading: ${missing.length}`);
  missing.forEach((url) => console.log(`  ${url}`));
  console.log(`On another host: ${elsewhere.length}`);
  elsewhere.forEach((url) => console.log(`  ${url}`));
  console.log(`Still to move: ${unmoved.length}`);
  return missing.length + elsewhere.length + unmoved.length === 0;
}

function report(changes: RowChange[]) {
  const perColumn = new Map<string, number>();
  const hosts = new Set<string>();
  for (const { table, column, move } of changes) {
    const name = `${table}.${column}`;
    perColumn.set(name, (perColumn.get(name) ?? 0) + 1);
    hosts.add(new URL(move.from).origin);
  }
  console.log(`Objects to copy and rows to rewrite: ${changes.length}`);
  perColumn.forEach((count, name) => console.log(`  ${name}: ${count}`));
  console.log(`Copying from: ${[...hosts].join(", ") || "nothing"}`);
  changes.forEach(({ move }) =>
    console.log(`  ${move.from}\n    -> ${move.to}`),
  );
}

async function copyAll(changes: RowChange[], origin: string) {
  for (const { move } of changes) {
    const sourceSize = await size(move.from);
    if (sourceSize === null) throw new Error(`Source missing: ${move.from}`);
    const target = `${origin}/${move.key}`;
    if ((await size(target)) !== sourceSize) await copy(move.from, move.key);
    if ((await size(target)) !== sourceSize) {
      throw new Error(`Copy does not match its source: ${target}`);
    }
    console.log(`copied ${move.key}`);
  }
}

async function rewrite(db: pg.Client, changes: RowChange[]) {
  await db.query("BEGIN");
  try {
    for (const { table, column, id, move } of changes) {
      const result = await db.query(
        `UPDATE ${table} SET ${column} = $1
         WHERE id::text = $2 AND ${column} = $3`,
        [move.to, id, move.from],
      );
      if (result.rowCount !== 1) {
        throw new Error(`${table}.${column} ${id} changed during the run`);
      }
    }
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  }
}

async function main() {
  const apply = process.argv.includes("--apply");
  const checkOnly = process.argv.includes("--verify");
  const origin = r2Config().publicOrigin;
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const values = await readValues(db);
    if (checkOnly) {
      if (!(await verify(values, origin))) process.exitCode = 1;
      return;
    }
    const changes = planChanges(values, origin);
    report(changes);
    if (!apply) {
      const missing: string[] = [];
      for (const { move } of changes) {
        if ((await size(move.from)) === null) missing.push(move.from);
      }
      console.log(`Sources that do not load: ${missing.length}`);
      missing.forEach((url) => console.log(`  ${url}`));
      console.log("Dry run. Nothing was changed.");
      return;
    }
    await copyAll(changes, origin);
    mkdirSync("../../drafts", { recursive: true });
    const record = `../../drafts/r2-merge-${Date.now()}.json`;
    writeFileSync(record, JSON.stringify(changes, null, 2));
    console.log(`Old and new URLs recorded in ${record}`);
    await rewrite(db, changes);
    console.log(`Rewrote ${changes.length} values. Run with --verify next.`);
  } finally {
    await db.end();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
