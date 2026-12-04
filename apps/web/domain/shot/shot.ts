import type {
  RecordStatus,
  ShotContent,
  ShotContentInput,
} from "@/schemas/shot";
import type { ShotCursorPosition, ShotSortValue } from "@/schemas/shot-cursor";
import type { ShotSortKey } from "@/schemas/shot-sort";

export type Shot = ShotContent & {
  id: string;
  recordStatus: RecordStatus;
  changeNo: number;
  createDate: Date;
  createBy: string;
  changeDate: Date;
  changeBy: string;
};

export function isPubliclyVisible(shot: Pick<Shot, "recordStatus">): boolean {
  return shot.recordStatus === "Active";
}

// UTC so the name and the default day match the calendar-day convention used for takenAt.
const UNTITLED_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function utcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function untitledShotTitle(createDate: Date): string {
  return `Untitled ${UNTITLED_DATE_FORMAT.format(createDate)}`;
}

export function completeShotContent(
  input: ShotContentInput,
  createDate: Date,
): ShotContent {
  return {
    ...input,
    title: input.title ?? untitledShotTitle(createDate),
    takenAt: input.takenAt ?? utcDay(createDate),
  };
}

const SORT_VALUE_READERS = {
  date: (shot) => shot.takenAt,
  added: (shot) => shot.createDate,
  title: (shot) => shot.title,
  place: (shot) => shot.place,
  status: (shot) => shot.recordStatus,
  kept: (shot) => shot.isKept,
} satisfies Record<ShotSortKey, (shot: Shot) => ShotSortValue>;

export function shotCursorPosition(
  shot: Shot,
  key: ShotSortKey,
): ShotCursorPosition {
  return { value: SORT_VALUE_READERS[key](shot), id: shot.id };
}

/** Postgres unique violation: another shot already holds this photo hash. */
export function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

export type ShotAuditEvent = {
  sub: string;
  shotId: string;
  action: "soft-delete" | "hard-delete";
  at: Date;
};
