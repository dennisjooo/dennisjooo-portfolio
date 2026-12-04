import { IDEMPOTENCY_TTL_HOURS, MAX_PAGE_SIZE } from "@/config/limits";
import type { RecordStatus, ShotContent } from "@/schemas/shot";
import { OBJECT_ID_PATTERN } from "@/schemas/shot-cursor";
import { type ShotSort, type ShotSortKey } from "@/schemas/shot-sort";
import { shotCursorPosition, type Shot } from "@/domain/shot/shot";
import type {
  ShotPageQuery,
  ShotPageResult,
  ShotRepository,
} from "@/domain/shot/shot-repository";
import { getPool, rel } from "@/data-access/pg-connection";

const HOUR_MS = 60 * 60 * 1000;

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

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

function splitContent(content: ShotContent): {
  set: {
    title: string;
    place: string;
    takenAt: Date;
    isKept: boolean;
    imageUrl: string;
    thumbUrl: string;
    notes: string | null;
    imageSha256: string | null;
  };
} {
  return {
    set: {
      title: content.title,
      place: content.place,
      takenAt: content.takenAt,
      isKept: content.isKept,
      imageUrl: content.imageUrl,
      thumbUrl: content.thumbUrl,
      notes: content.notes ?? null,
      imageSha256: content.imageSha256 ?? null,
    },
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

type PageWindow = Omit<ShotPageQuery, "sort"> & { skip?: number };

function pageSize(limit: number): number {
  return Math.min(Math.max(limit, 1), MAX_PAGE_SIZE);
}

function afterClause(
  expr: string,
  query: PageWindow,
  sort: ShotSort,
  params: unknown[],
): string {
  if (!query.after) return "";
  const op = sort.direction === "asc" ? ">" : "<";
  let value: unknown = query.after.value;
  if (sort.key === "title" || sort.key === "place") {
    value = String(query.after.value).toLowerCase();
  }
  params.push(value, query.after.id);
  const v = `$${params.length - 1}`;
  const id = `$${params.length}`;
  return `AND (${expr} ${op} ${v} OR (${expr} = ${v} AND s.id ${op} ${id}))`;
}

function toPageResult(
  records: ShotRow[],
  limit: number,
  sort: ShotSort,
): ShotPageResult {
  const page = records.slice(0, limit);
  const last = page.at(-1);
  return {
    items: page.map(toShot),
    next:
      records.length > limit && last
        ? shotCursorPosition(toShot(last), sort.key)
        : null,
  };
}

async function findPage(
  where: string,
  whereParams: unknown[],
  query: PageWindow,
  sort: ShotSort,
): Promise<ShotPageResult> {
  const limit = pageSize(query.limit);
  const dir = sort.direction === "asc" ? "ASC" : "DESC";
  const params = [...whereParams];
  const shots = rel("shots");

  const expr = SORT_EXPR[sort.key];
  const after = afterClause(expr, query, sort, params);
  params.push(limit + 1);
  const skip = query.skip ? `OFFSET ${Number(query.skip)}` : "";
  const result = await getPool().query<ShotRow>(
    `SELECT s.* FROM ${shots} s
     WHERE ${where} ${after}
     ORDER BY ${expr} ${dir}, s.id ${dir}
     ${skip}
     LIMIT $${params.length}`,
    params,
  );
  return toPageResult(result.rows, limit, sort);
}

let shotIdSeq = 0;

export function createShotRepository(): ShotRepository {
  const shots = () => rel("shots");
  const keys = () => rel("shot_idempotency_keys");
  const pool = () => getPool();

  return {
    newShotId() {
      const buf = Buffer.alloc(12);
      buf.writeUInt32BE(Math.floor(Date.now() / 1000), 0);
      buf.writeUInt32BE(0, 4);
      buf.writeUInt32BE(++shotIdSeq, 8);
      return buf.toString("hex");
    },

    async findShotById(id) {
      if (!OBJECT_ID_PATTERN.test(id)) return null;
      const result = await pool().query<ShotRow>(
        `SELECT * FROM ${shots()} WHERE id = $1`,
        [id],
      );
      const row = result.rows[0];
      return row ? toShot(row) : null;
    },

    findActiveShots({ sort, ...query }) {
      return findPage(`s.record_status = 'Active'`, [], query, sort);
    },

    async findAllShots({ recordStatus, search, sort, ...window }) {
      const params: string[] = [];
      const clauses = ["TRUE"];
      if (recordStatus) {
        params.push(recordStatus);
        clauses.push(`s.record_status = $${params.length}`);
      }
      if (search) {
        // Escaped so % and _ match themselves.
        params.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
        clauses.push(
          `(s.title ILIKE $${params.length} OR s.place ILIKE $${params.length})`,
        );
      }
      const where = clauses.join(" AND ");
      const [page, count] = await Promise.all([
        findPage(where, params, window, sort),
        pool().query<{ n: string }>(
          `SELECT count(*)::text AS n FROM ${shots()} s WHERE ${where}`,
          params,
        ),
      ]);
      return { items: page.items, total: Number(count.rows[0]?.n ?? 0) };
    },

    async insertShot(id, content, actorSub) {
      if (!OBJECT_ID_PATTERN.test(id)) {
        throw new Error("insertShot needs a 24-hex shot id.");
      }
      const now = new Date();
      const { set } = splitContent(content);
      try {
        const inserted = await pool().query<ShotRow>(
          `INSERT INTO ${shots()} (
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
            set.title,
            set.place,
            set.takenAt,
            set.notes,
            set.isKept,
            set.imageUrl,
            set.thumbUrl,
            set.imageSha256,
            now,
            actorSub,
          ],
        );
        if (inserted.rows[0]) return toShot(inserted.rows[0]);
        const existing = await pool().query<ShotRow>(
          `SELECT * FROM ${shots()} WHERE id = $1`,
          [id],
        );
        const row = existing.rows[0];
        if (!row) throw new Error("Upsert returned no shot.");
        return toShot(row);
      } catch (error) {
        if (isUniqueViolation(error)) {
          throw Object.assign(new Error("duplicate key"), { code: 11000 });
        }
        throw error;
      }
    },

    async updateShotIfChangeNoMatches(id, expectedChangeNo, content, actorSub) {
      if (!OBJECT_ID_PATTERN.test(id)) return null;
      const { set } = splitContent(content);
      const result = await pool().query<ShotRow>(
        `UPDATE ${shots()} SET
           title = $3, place = $4, taken_at = $5, notes = $6, is_kept = $7,
           image_url = $8, thumb_url = $9, image_sha256 = COALESCE($10, image_sha256),
           change_date = $11, change_by = $12, change_no = change_no + 1
         WHERE id = $1 AND change_no = $2
         RETURNING *`,
        [
          id,
          expectedChangeNo,
          set.title,
          set.place,
          set.takenAt,
          set.notes,
          set.isKept,
          set.imageUrl,
          set.thumbUrl,
          set.imageSha256,
          new Date(),
          actorSub,
        ],
      );
      const row = result.rows[0];
      return row ? toShot(row) : null;
    },

    async softDeleteShot(id, actorSub) {
      if (!OBJECT_ID_PATTERN.test(id)) return null;
      const result = await pool().query<ShotRow>(
        `UPDATE ${shots()} SET
           record_status = 'Deactive', change_date = $2, change_by = $3,
           change_no = change_no + 1
         WHERE id = $1 AND record_status = 'Active'
         RETURNING *`,
        [id, new Date(), actorSub],
      );
      const row = result.rows[0];
      return row ? toShot(row) : null;
    },

    async reactivateShot(id, actorSub) {
      if (!OBJECT_ID_PATTERN.test(id)) return null;
      const result = await pool().query<ShotRow>(
        `UPDATE ${shots()} SET
           record_status = 'Active', change_date = $2, change_by = $3,
           change_no = change_no + 1
         WHERE id = $1 AND record_status = 'Deactive'
         RETURNING *`,
        [id, new Date(), actorSub],
      );
      const row = result.rows[0];
      return row ? toShot(row) : null;
    },

    async setShotKept(id, isKept, actorSub) {
      if (!OBJECT_ID_PATTERN.test(id)) return null;
      const result = await pool().query<ShotRow>(
        `UPDATE ${shots()} SET
           is_kept = $2, change_date = $3, change_by = $4, change_no = change_no + 1
         WHERE id = $1 AND is_kept IS DISTINCT FROM $2
         RETURNING *`,
        [id, isKept, new Date(), actorSub],
      );
      const row = result.rows[0];
      return row ? toShot(row) : null;
    },

    async hardDeleteShot(id) {
      if (!OBJECT_ID_PATTERN.test(id)) return null;
      const result = await pool().query<ShotRow>(
        `DELETE FROM ${shots()} WHERE id = $1 RETURNING *`,
        [id],
      );
      const row = result.rows[0];
      return row ? toShot(row) : null;
    },

    async findShotIdByImageSha256(sha256) {
      const result = await pool().query<{ id: string }>(
        `SELECT id FROM ${shots()} WHERE image_sha256 = $1`,
        [sha256],
      );
      return result.rows[0]?.id ?? null;
    },

    async claimIdempotencyKey(key, candidateShotId) {
      if (!OBJECT_ID_PATTERN.test(candidateShotId)) {
        throw new Error("claimIdempotencyKey needs a 24-hex shot id.");
      }
      await pool().query(
        `DELETE FROM ${keys()} WHERE id = $1 AND expires_at < now()`,
        [key],
      );
      const inserted = await pool().query<{ shot_id: string }>(
        `INSERT INTO ${keys()} (id, shot_id, expires_at)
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
      const existing = await pool().query<{ shot_id: string }>(
        `SELECT shot_id FROM ${keys()} WHERE id = $1`,
        [key],
      );
      const row = existing.rows[0];
      if (!row) throw new Error("Upsert returned no idempotency key.");
      return row.shot_id;
    },
  };
}
