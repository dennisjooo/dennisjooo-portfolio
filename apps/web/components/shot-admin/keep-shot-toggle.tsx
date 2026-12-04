"use client";

import { useMutation } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useRefreshAdmin } from "@/components/admin/hooks/useRefreshAdmin";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { useTRPC } from "@/lib/trpc/client";
import { siteToast } from "@/lib/ui/siteToast";
import { cn } from "@/lib/utils";
import type { ShotAdminDto } from "@/schemas/shot-dto";

export function KeepShotToggle({
  shot,
}: {
  shot: Pick<ShotAdminDto, "id" | "isKept">;
}) {
  const trpc = useTRPC();
  const refresh = useRefreshAdmin("shots");
  const setKept = useMutation(
    trpc.shots.setKept.mutationOptions({
      onSuccess: refresh,
      onError: (error) => siteToast.error(error.message),
    }),
  );
  const label = shot.isKept
    ? SHOT_COPY.rowActions.unkeep
    : SHOT_COPY.rowActions.keep;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={shot.isKept}
      disabled={setKept.isPending}
      onClick={() => setKept.mutate({ id: shot.id, isKept: !shot.isKept })}
      className="inline-flex size-9 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
    >
      <Star
        aria-hidden
        className={cn("size-4", shot.isKept && "fill-current text-foreground")}
      />
    </button>
  );
}
