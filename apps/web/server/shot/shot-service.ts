import {
  claimIdempotencyKey,
  findActiveShots,
  findShotById,
  insertShot,
  newShotId,
  updateShotIfChangeNoMatches,
} from "@/data-access/shot/postgres-shot-repository";
import {
  completeShotContent,
  shotCursorPosition,
  type Shot,
} from "@/domain/shot/shot";
import type {
  ShotContentInput,
  ShotListInput,
  ShotUpdateInput,
} from "@/schemas/shot";
import { encodeShotCursor } from "@/schemas/shot-cursor";
import type { ShotSort } from "@/schemas/shot-sort";

export type ShotPage = {
  items: Shot[];
  nextCursor: string | null;
};

export async function listPublicShots(input: ShotListInput): Promise<ShotPage> {
  const sort: ShotSort = { key: input.sort, direction: input.direction };
  const result = await findActiveShots({
    after: input.cursor?.position,
    limit: input.limit,
    sort,
  });
  return {
    items: result.items,
    nextCursor: result.next
      ? encodeShotCursor({ sort, position: result.next })
      : null,
  };
}

/** Returns null for a missing shot and for a Deactive one, so callers cannot tell them apart. */
export async function getPublicShot(id: string): Promise<Shot | null> {
  const shot = await findShotById(id);
  return shot?.recordStatus === "Active" ? shot : null;
}

export async function getPublicShotNeighbors(
  shot: Shot,
  sort: ShotSort,
): Promise<{ previous: Shot | null; next: Shot | null }> {
  const after = shotCursorPosition(shot, sort.key);
  const reversed: ShotSort = {
    key: sort.key,
    direction: sort.direction === "asc" ? "desc" : "asc",
  };
  const [previous, next] = await Promise.all([
    findActiveShots({ after, limit: 1, sort: reversed }),
    findActiveShots({ after, limit: 1, sort }),
  ]);
  return {
    previous: previous.items[0] ?? null,
    next: next.items[0] ?? null,
  };
}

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
  if (current.changeNo !== changeNo) return null;
  return updateShotIfChangeNoMatches(
    current.id,
    changeNo,
    completeShotContent(input, current.createDate),
    actorSub,
  );
}
