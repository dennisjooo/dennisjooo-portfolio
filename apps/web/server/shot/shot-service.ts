import {
  claimIdempotencyKey,
  insertShot,
  newShotId,
  updateShotIfChangeNoMatches,
} from "@/data-access/shot/postgres-shot-repository";
import { completeShotContent, type Shot } from "@/domain/shot/shot";
import type { ShotContentInput, ShotUpdateInput } from "@/schemas/shot";

export async function createShot(params: {
  content: ShotContentInput;
  idempotencyKey: string;
  actorSub: string;
}): Promise<Shot> {
  // Claim first so two requests with one key resolve to one id, and insertShot is
  // insert-if-absent on that id, so a retry after a half-finished create still lands once.
  const shotId = await claimIdempotencyKey(params.idempotencyKey, newShotId());
  return insertShot(
    shotId,
    completeShotContent(params.content, new Date()),
    params.actorSub,
  );
}

/** Returns null when the shot changed since the caller read it. */
export async function updateShot(
  current: Shot,
  { changeNo, ...input }: ShotUpdateInput,
  actorSub: string,
): Promise<Shot | null> {
  return updateShotIfChangeNoMatches(
    current.id,
    changeNo,
    completeShotContent(input, current.createDate),
    actorSub,
  );
}
