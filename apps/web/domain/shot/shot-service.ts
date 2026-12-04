import type {
  AdminShotListInput,
  ShotContentInput,
  ShotListInput,
  ShotUpdateInput,
} from "@/schemas/shot";
import { encodeShotCursor } from "@/schemas/shot-cursor";
import type { ShotSort } from "@/schemas/shot-sort";
import {
  completeShotContent,
  isPubliclyVisible,
  shotCursorPosition,
  type Shot,
} from "@/domain/shot/shot";
import type {
  ShotPageResult,
  ShotRepository,
} from "@/domain/shot/shot-repository";

export type ShotPage = {
  items: Shot[];
  nextCursor: string | null;
};

export type AdminShotPage = {
  items: Shot[];
  page: number;
  pageCount: number;
  total: number;
};

export type ShotNeighbors = {
  previous: Shot | null;
  next: Shot | null;
};

export type UpdateShotResult =
  { ok: true; shot: Shot } | { ok: false; error: "not_found" | "conflict" };

function toPage(result: ShotPageResult, sort: ShotSort): ShotPage {
  return {
    items: result.items,
    nextCursor: result.next
      ? encodeShotCursor({ sort, position: result.next })
      : null,
  };
}

export async function listPublicShots(
  repository: ShotRepository,
  input: ShotListInput,
): Promise<ShotPage> {
  const sort: ShotSort = { key: input.sort, direction: input.direction };
  return toPage(
    await repository.findActiveShots({
      after: input.cursor?.position,
      limit: input.limit,
      sort,
    }),
    sort,
  );
}

export async function listAdminShots(
  repository: ShotRepository,
  input: AdminShotListInput,
): Promise<AdminShotPage> {
  const { items, total } = await repository.findAllShots({
    skip: (input.page - 1) * input.limit,
    limit: input.limit,
    recordStatus: input.status === "all" ? undefined : input.status,
    search: input.q || undefined,
    sort: { key: input.sort, direction: input.direction },
  });
  return {
    items,
    page: input.page,
    pageCount: Math.max(1, Math.ceil(total / input.limit)),
    total,
  };
}

/** Returns null for a missing shot and for a Deactive one, so callers cannot tell them apart. */
export async function getPublicShot(
  repository: ShotRepository,
  id: string,
): Promise<Shot | null> {
  const shot = await repository.findShotById(id);
  return shot && isPubliclyVisible(shot) ? shot : null;
}

export async function getPublicShotNeighbors(
  repository: ShotRepository,
  shot: Shot,
  sort: ShotSort,
): Promise<ShotNeighbors> {
  const after = shotCursorPosition(shot, sort.key);
  const reversed: ShotSort = {
    key: sort.key,
    direction: sort.direction === "asc" ? "desc" : "asc",
  };
  const [previous, next] = await Promise.all([
    repository.findActiveShots({ after, limit: 1, sort: reversed }),
    repository.findActiveShots({ after, limit: 1, sort }),
  ]);
  return {
    previous: previous.items[0] ?? null,
    next: next.items[0] ?? null,
  };
}

export function isImageSha256TakenByOther(
  ownerId: string | null,
  exceptId?: string,
): boolean {
  return ownerId !== null && ownerId !== exceptId;
}

export async function createShot(
  repository: ShotRepository,
  params: {
    content: ShotContentInput;
    idempotencyKey: string;
    actorSub: string;
  },
): Promise<Shot> {
  // Claim first so two requests with one key resolve to one id, and insertShot is
  // insert-if-absent on that id, so a retry after a half-finished create still lands once.
  const shotId = await repository.claimIdempotencyKey(
    params.idempotencyKey,
    repository.newShotId(),
  );
  return repository.insertShot(
    shotId,
    completeShotContent(params.content, new Date()),
    params.actorSub,
  );
}

export async function updateShot(
  repository: ShotRepository,
  params: { id: string; input: ShotUpdateInput; actorSub: string },
): Promise<UpdateShotResult> {
  const current = await repository.findShotById(params.id);
  if (!current) return { ok: false, error: "not_found" };

  const { changeNo, ...input } = params.input;
  if (current.changeNo !== changeNo) return { ok: false, error: "conflict" };

  const updated = await repository.updateShotIfChangeNoMatches(
    params.id,
    changeNo,
    completeShotContent(input, current.createDate),
    params.actorSub,
  );
  return updated
    ? { ok: true, shot: updated }
    : { ok: false, error: "conflict" };
}

/**
 * The shot after an idempotent write. The repository writes nothing when the
 * shot is already in the wanted state, so the stored shot is the answer then.
 * Null means the shot is missing.
 */
async function writtenOrCurrent(
  repository: ShotRepository,
  id: string,
  write: Promise<Shot | null>,
): Promise<Shot | null> {
  return (await write) ?? repository.findShotById(id);
}

export function softDeleteShot(
  repository: ShotRepository,
  { id, actorSub }: { id: string; actorSub: string },
) {
  return writtenOrCurrent(
    repository,
    id,
    repository.softDeleteShot(id, actorSub),
  );
}

export function reactivateShot(
  repository: ShotRepository,
  { id, actorSub }: { id: string; actorSub: string },
) {
  return writtenOrCurrent(
    repository,
    id,
    repository.reactivateShot(id, actorSub),
  );
}

export function setShotKept(
  repository: ShotRepository,
  { id, isKept, actorSub }: { id: string; isKept: boolean; actorSub: string },
) {
  return writtenOrCurrent(
    repository,
    id,
    repository.setShotKept(id, isKept, actorSub),
  );
}
