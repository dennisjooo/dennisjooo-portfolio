"use client";

import {
  ExternalLink,
  Eye,
  EyeOff,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  ShotConfirmDialog,
  type ShotRemoval,
} from "@/components/shot-admin/shot-confirm-dialog";
import { useReactivateShot } from "@/components/shot-admin/use-reactivate-shot";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ShotAdminDto } from "@/schemas/shot-dto";

const itemClass = "min-h-11 cursor-pointer px-2.5";

export function ShotRowMenu({ shot }: { shot: ShotAdminDto }) {
  const [removal, setRemoval] = useState<ShotRemoval | null>(null);
  const reactivate = useReactivateShot();
  const isActive = shot.recordStatus === "Active";

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={SHOT_COPY.rowActions.menu}
            disabled={reactivate.isPending}
            className="inline-flex size-9 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            <MoreHorizontal aria-hidden className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem asChild className={itemClass}>
            <Link href={`/admin/shots/${shot.id}`}>
              <Pencil aria-hidden />
              {SHOT_COPY.rowActions.edit}
            </Link>
          </DropdownMenuItem>
          {isActive ? (
            <DropdownMenuItem asChild className={itemClass}>
              <Link href={`/shots/${shot.id}`} target="_blank">
                <ExternalLink aria-hidden />
                {SHOT_COPY.rowActions.view}
              </Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          {isActive ? (
            <DropdownMenuItem
              className={itemClass}
              onSelect={() => setRemoval("hide")}
            >
              <EyeOff aria-hidden />
              {SHOT_COPY.softDelete.trigger}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className={itemClass}
              onSelect={() => reactivate.mutate({ id: shot.id })}
            >
              <Eye aria-hidden />
              {SHOT_COPY.reactivate.trigger}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            variant="destructive"
            className={itemClass}
            onSelect={() => setRemoval("delete")}
          >
            <Trash2 aria-hidden />
            {SHOT_COPY.hardDelete.trigger}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ShotConfirmDialog
        shotId={shot.id}
        removal={removal}
        onClose={() => setRemoval(null)}
      />
    </>
  );
}
