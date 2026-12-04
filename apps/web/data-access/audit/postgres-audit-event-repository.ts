import { randomBytes } from "node:crypto";
import { query } from "@/data-access/pg-connection";
import { rel } from "@/data-access/schema";
import type { ShotAuditEvent } from "@/domain/shot/shot";

export async function appendShotAudit(event: ShotAuditEvent): Promise<void> {
  await query(
    `INSERT INTO ${rel("shot_audit_events")} (id, sub, shot_id, action, at)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      randomBytes(12).toString("hex"),
      event.sub,
      event.shotId,
      event.action,
      event.at,
    ],
  );
}
