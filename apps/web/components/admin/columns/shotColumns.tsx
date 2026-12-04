import Link from "next/link";
import type { ReactNode } from "react";
import type { Column } from "@/components/admin/layout/adminTableTypes";
import { KeepShotToggle } from "@/components/shot-admin/keep-shot-toggle";
import { ShotRowMenu } from "@/components/shot-admin/shot-row-menu";
import { formatShotDate } from "@/components/shots/format-shot-date";
import { SHOT_COPY, STATUS_LABELS } from "@/components/shots/shot-copy";
import { cn } from "@/lib/utils";
import type { ShotAdminDto } from "@/schemas/shot-dto";

// Hidden shots read muted across the row.
function cellText(shot: ShotAdminDto, children: ReactNode, className?: string) {
  return (
    <span
      className={cn(
        shot.recordStatus !== "Active" && "text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function createShotColumns(): Column<ShotAdminDto>[] {
  return [
    {
      header: SHOT_COPY.columns.title,
      accessorKey: "title",
      sortable: true,
      primary: true,
      cell: (shot) => (
        <Link
          href={`/admin/shots/${shot.id}`}
          className="font-semibold underline-offset-4 hover:underline"
        >
          {cellText(shot, shot.title)}
        </Link>
      ),
    },
    {
      header: SHOT_COPY.columns.place,
      accessorKey: "place",
      sortable: true,
      cell: (shot) => cellText(shot, shot.place),
    },
    {
      header: SHOT_COPY.columns.takenAt,
      accessorKey: "takenAt",
      sortable: true,
      cell: (shot) =>
        cellText(
          shot,
          formatShotDate(shot.takenAt),
          "font-mono text-xs whitespace-nowrap",
        ),
    },
    {
      header: SHOT_COPY.columns.createDate,
      accessorKey: "createDate",
      sortable: true,
      cell: (shot) =>
        cellText(
          shot,
          formatShotDate(shot.createDate),
          "font-mono text-xs whitespace-nowrap",
        ),
    },
    {
      header: SHOT_COPY.columns.recordStatus,
      accessorKey: "recordStatus",
      sortable: true,
      cell: (shot) =>
        cellText(
          shot,
          STATUS_LABELS[shot.recordStatus],
          "inline-flex bg-muted px-2 py-1 font-mono text-xs",
        ),
    },
    {
      header: SHOT_COPY.columns.isKept,
      accessorKey: "isKept",
      sortable: true,
      cell: (shot) => <KeepShotToggle shot={shot} />,
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (shot) => <ShotRowMenu shot={shot} />,
    },
  ];
}
