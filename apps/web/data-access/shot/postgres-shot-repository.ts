import { randomBytes } from "node:crypto";
import { IDEMPOTENCY_TTL_HOURS } from "@/config/limits";
import type { RecordStatus, ShotContent } from "@/schemas/shot";
import { type ShotSort, type ShotSortKey } from "@/schemas/shot-sort";
import type { Shot } from "@/domain/shot/shot";
import { query } from "@/data-access/pg-connection";
import { rel } from "@/data-access/schema";

type AdminShotPageQuery = {
  limit: number;
  sort: ShotSort;
  skip: number;
  recordStatus?: RecordStatus;
  /** Case-insensitive part of the title or place. */
  search?: string;
};

/** Another shot already holds this photo hash (Postgres unique violation). */
export function isDuplicatePhotoError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

const HOUR_MS = 60 * 60 * 1000;
const SHOTS = rel("shots");
const KEYS = rel("shot_idempotency_keys");

type ShotRow = {
  id: string;
  title: string;
  place: string;
  taken_at: Date;
  notes: string | null;
  is_kept: boolean;
  image_url: string;
  thumb_url: string;
  image_sha256: string | null;
  record_status: RecordStatus;
  change_no: number;
  create_date: Date;
  create_by: string;
  change_date: Date;
  change_by: string;
};

function toShot(row: ShotRow): Shot {
  return {
    id: row.id,
    title: row.title,
    place: row.place,
    takenAt: row.taken_at,
    ...(row.notes != null ? { notes: row.notes } : {}),
    isKept: row.is_kept,
    imageUrl: row.image_url,
    thumbUrl: row.thumb_url,
    ...(row.image_sha256 ? { imageSha256: row.image_sha256 } : {}),
    recordStatus: row.record_status,
    changeNo: row.change_no,
    createDate: row.create_date,
    createBy: row.create_by,
    changeDate: row.change_date,
    changeBy: row.change_by,
  };
}

const SORT_EXPR: Record<ShotSortKey, string> = {
  date: "s.taken_at",
  added: "s.create_date",
  title: "lower(s.title)",
  place: "lower(s.place)",
  status: "s.record_status",
  kept: "s.is_kept",
};

async function queryShot(
  text: string,
  params: unknown[],
): Promise<Shot | null> {
  const row = (await query<ShotRow>(text, params)).rows[0];
  return row ? toShot(row) : null;
}

export const findShotById = (id: string) =>
  queryShot(`SELECT * FROM ${SHOTS} WHERE id = $1`, [id]);

export const newShotId = () => randomBytes(12).toString("hex");

export async function findAllActiveShots(): Promise<Shot[]> {
  const result = await query<ShotRow>(
    `SELECT s.* FROM ${SHOTS} s
     WHERE s.record_status = 'Active'
     ORDER BY s.id`,
  );
  return result.rows.map(toShot);
}

export async function findAllShots({
  recordStatus,
  search,
  sort,
  limit,
  skip,
}: AdminShotPageQuery) {
  const params: string[] = [];
  const clauses = ["TRUE"];
  if (recordStatus) {
    params.push(recordStatus);
    clauses.push(`s.record_status = $${params.length}`);
  }
  if (search) {
    params.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
    clauses.push(
      `(s.title ILIKE $${params.length} OR s.place ILIKE $${params.length})`,
    );
  }
  const where = clauses.join(" AND ");
  const dir = sort.direction === "asc" ? "ASC" : "DESC";
  const [page, count] = await Promise.all([
    query<ShotRow>(
      `SELECT s.* FROM ${SHOTS} s
       WHERE ${where}
       ORDER BY ${SORT_EXPR[sort.key]} ${dir}, s.id ${dir}
       OFFSET $${params.length + 1} LIMIT $${params.length + 2}`,
      [...params, skip, limit],
    ),
    query<{ n: string }>(
      `SELECT count(*)::text AS n FROM ${SHOTS} s WHERE ${where}`,
      params,
    ),
  ]);
  return { items: page.rows.map(toShot), total: Number(count.rows[0]?.n ?? 0) };
}

export async function insertShot(
  id: string,
  content: ShotContent,
  actorSub: string,
) {
  const inserted = await queryShot(
    `INSERT INTO ${SHOTS} (
       id, title, place, taken_at, notes, is_kept, image_url, thumb_url,
       image_sha256, record_status, change_no, create_date, create_by,
       change_date, change_by
     ) VALUES (
       $1, $2, $3, $4, $5, $6, $7, $8, $9, 'Active', 1, $10, $11, $10, $11
     )
     ON CONFLICT (id) DO NOTHING
     RETURNING *`,
    [
      id,
      content.title,
      content.place,
      content.takenAt,
      content.notes ?? null,
      content.isKept,
      content.imageUrl,
      content.thumbUrl,
      content.imageSha256 ?? null,
      new Date(),
      actorSub,
    ],
  );
  const shot = inserted ?? (await findShotById(id));
  if (!shot) throw new Error("Upsert returned no shot.");
  return shot;
}

export function updateShotIfChangeNoMatches(
  id: string,
  expectedChangeNo: number,
  content: ShotContent,
  actorSub: string,
) {
  return queryShot(
    `UPDATE ${SHOTS} SET
       title = $3, place = $4, taken_at = $5, notes = $6, is_kept = $7,
       image_url = $8, thumb_url = $9, image_sha256 = COALESCE($10, image_sha256),
       change_date = $11, change_by = $12, change_no = change_no + 1
     WHERE id = $1 AND change_no = $2
     RETURNING *`,
    [
      id,
      expectedChangeNo,
      content.title,
      content.place,
      content.takenAt,
      content.notes ?? null,
      content.isKept,
      content.imageUrl,
      content.thumbUrl,
      content.imageSha256 ?? null,
      new Date(),
      actorSub,
    ],
  );
}

export function softDeleteShot(id: string, actorSub: string) {
  return queryShot(
    `UPDATE ${SHOTS} SET
       record_status = 'Deactive', change_date = $2, change_by = $3,
       change_no = change_no + 1
     WHERE id = $1 AND record_status = 'Active'
     RETURNING *`,
    [id, new Date(), actorSub],
  );
}

export function reactivateShot(id: string, actorSub: string) {
  return queryShot(
    `UPDATE ${SHOTS} SET
       record_status = 'Active', change_date = $2, change_by = $3,
       change_no = change_no + 1
     WHERE id = $1 AND record_status = 'Deactive'
     RETURNING *`,
    [id, new Date(), actorSub],
  );
}

export function setShotKept(id: string, isKept: boolean, actorSub: string) {
  return queryShot(
    `UPDATE ${SHOTS} SET
       is_kept = $2, change_date = $3, change_by = $4, change_no = change_no + 1
     WHERE id = $1 AND is_kept IS DISTINCT FROM $2
     RETURNING *`,
    [id, isKept, new Date(), actorSub],
  );
}

export function hardDeleteShot(id: string) {
  return queryShot(`DELETE FROM ${SHOTS} WHERE id = $1 RETURNING *`, [id]);
}

export async function findShotIdByImageSha256(sha256: string) {
  const result = await query<{ id: string }>(
    `SELECT id FROM ${SHOTS} WHERE image_sha256 = $1`,
    [sha256],
  );
  return result.rows[0]?.id ?? null;
}

export async function claimIdempotencyKey(
  key: string,
  candidateShotId: string,
) {
  await query(`DELETE FROM ${KEYS} WHERE id = $1 AND expires_at < now()`, [
    key,
  ]);
  const inserted = await query<{ shot_id: string }>(
    `INSERT INTO ${KEYS} (id, shot_id, expires_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO NOTHING
     RETURNING shot_id`,
    [
      key,
      candidateShotId,
      new Date(Date.now() + IDEMPOTENCY_TTL_HOURS * HOUR_MS),
    ],
  );
  if (inserted.rows[0]) return inserted.rows[0].shot_id;
  const existing = await query<{ shot_id: string }>(
    `SELECT shot_id FROM ${KEYS} WHERE id = $1`,
    [key],
  );
  const row = existing.rows[0];
  if (!row) throw new Error("Upsert returned no idempotency key.");
  return row.shot_id;
}

export async function countShotsByStatus(): Promise<
  Record<RecordStatus, number>
> {
  const { rows } = await query<{ record_status: RecordStatus; n: number }>(
    `SELECT record_status, count(*)::int AS n FROM ${SHOTS} GROUP BY record_status`,
  );
  const counts = { Active: 0, Deactive: 0 };
  for (const row of rows) counts[row.record_status] = row.n;
  return counts;
}
