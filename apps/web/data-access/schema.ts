import type { Pool } from "pg";

export const SHOT_SCHEMA = "shot_log";

export function rel(table: string): string {
  return `${SHOT_SCHEMA}.${table}`;
}

export async function ensureShotSchema(pool: Pool): Promise<void> {
  await pool.query(`CREATE SCHEMA IF NOT EXISTS ${SHOT_SCHEMA}`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${rel("shots")} (
      id text PRIMARY KEY,
      title text NOT NULL,
      place text NOT NULL DEFAULT '',
      taken_at timestamptz NOT NULL,
      notes text,
      is_kept boolean NOT NULL,
      image_url text NOT NULL,
      thumb_url text NOT NULL,
      image_sha256 text,
      record_status text NOT NULL,
      change_no integer NOT NULL,
      create_date timestamptz NOT NULL,
      create_by text NOT NULL,
      change_date timestamptz NOT NULL,
      change_by text NOT NULL
    )
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS shots_image_sha256_uidx
      ON ${rel("shots")} (image_sha256)
      WHERE image_sha256 IS NOT NULL
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_active_taken_idx ON ${rel("shots")} (record_status, taken_at DESC, id DESC)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_active_added_idx ON ${rel("shots")} (record_status, create_date DESC, id DESC)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_taken_idx ON ${rel("shots")} (taken_at DESC, id DESC)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_added_idx ON ${rel("shots")} (create_date DESC, id DESC)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_title_idx ON ${rel("shots")} (lower(title), id)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_place_idx ON ${rel("shots")} (lower(place), id)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_status_idx ON ${rel("shots")} (record_status, id)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shots_kept_idx ON ${rel("shots")} (is_kept, id)`,
  );
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${rel("shot_audit_events")} (
      id text PRIMARY KEY,
      sub text NOT NULL,
      shot_id text NOT NULL,
      action text NOT NULL,
      at timestamptz NOT NULL
    )
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS shot_audit_events_shot_idx ON ${rel("shot_audit_events")} (shot_id, at DESC)`,
  );
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${rel("shot_idempotency_keys")} (
      id text PRIMARY KEY,
      shot_id text NOT NULL,
      expires_at timestamptz NOT NULL
    )
  `);
  for (const table of ["shots", "shot_audit_events", "shot_idempotency_keys"]) {
    await pool.query(
      `ALTER TABLE ${rel(table)} DROP COLUMN IF EXISTS mongo_doc`,
    );
  }
}
