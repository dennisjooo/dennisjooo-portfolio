import type { RecordStatus, ShotContent } from "@/schemas/shot";
import type { ShotCursorPosition } from "@/schemas/shot-cursor";
import type { ShotSort } from "@/schemas/shot-sort";
import type { Shot } from "@/domain/shot/shot";

export type ShotPageQuery = {
  after?: ShotCursorPosition;
  limit: number;
  sort: ShotSort;
};

export type AdminShotPageQuery = Omit<ShotPageQuery, "after"> & {
  skip: number;
  recordStatus?: RecordStatus;
  /** Case-insensitive part of the title or place. */
  search?: string;
};

export type AdminShotPageResult = { items: Shot[]; total: number };

export type ShotPageResult = {
  items: Shot[];
  next: ShotCursorPosition | null;
};

// Soft-delete is the default removal. hardDeleteShot is the owner purge.
export type ShotRepository = {
  newShotId(): string;
  findShotById(id: string): Promise<Shot | null>;
  findActiveShots(query: ShotPageQuery): Promise<ShotPageResult>;
  findAllShots(query: AdminShotPageQuery): Promise<AdminShotPageResult>;
  /**
   * Inserts with the given id, or returns the existing shot if that id is already stored.
   * Audit fields are set here, never by the caller.
   */
  insertShot(id: string, content: ShotContent, actorSub: string): Promise<Shot>;
  /** Returns null without writing when the stored changeNo differs or the shot is missing. */
  updateShotIfChangeNoMatches(
    id: string,
    expectedChangeNo: number,
    content: ShotContent,
    actorSub: string,
  ): Promise<Shot | null>;
  /** Returns null without writing when the shot is missing or already Deactive. */
  softDeleteShot(id: string, actorSub: string): Promise<Shot | null>;
  /** Returns null without writing when the shot is missing or already Active. */
  reactivateShot(id: string, actorSub: string): Promise<Shot | null>;
  /** Returns null without writing when the shot is missing or isKept already matches. */
  setShotKept(
    id: string,
    isKept: boolean,
    actorSub: string,
  ): Promise<Shot | null>;
  /** Removes the document. Returns null when the shot is missing. */
  hardDeleteShot(id: string): Promise<Shot | null>;
  /** Id of the shot that stored this original-photo hash, if any. Includes Deactive. */
  findShotIdByImageSha256(sha256: string): Promise<string | null>;
  /**
   * Binds the key to candidateShotId if the key is new. Returns the shot id the key is bound to,
   * which is the earlier id on a repeat.
   */
  claimIdempotencyKey(key: string, candidateShotId: string): Promise<string>;
};
