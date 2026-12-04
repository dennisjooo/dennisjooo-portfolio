"use client";

import { useMutation } from "@tanstack/react-query";
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog";
import { useRefreshAdmin } from "@/components/admin/hooks/useRefreshAdmin";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { useTRPC } from "@/lib/trpc/client";
import { siteToast } from "@/lib/ui/siteToast";

export type ShotRemoval = "hide" | "delete";

export function ShotConfirmDialog({
  shotId,
  removal,
  onClose,
  onDone,
}: {
  shotId: string;
  removal: ShotRemoval | null;
  onClose: () => void;
  onDone?: () => void;
}) {
  const trpc = useTRPC();
  const refresh = useRefreshAdmin("shots");
  const callbacks = {
    onSuccess: async () => {
      onClose();
      onDone?.();
      await refresh();
    },
    onError: (error: { message: string }) => {
      siteToast.error(error.message);
    },
  };
  const hide = useMutation(trpc.shots.remove.mutationOptions(callbacks));
  const destroy = useMutation(trpc.shots.hardRemove.mutationOptions(callbacks));
  const isDelete = removal === "delete";
  const copy = isDelete ? SHOT_COPY.hardDelete : SHOT_COPY.softDelete;
  const mutation = isDelete ? destroy : hide;

  return (
    <ConfirmDialog
      open={removal !== null}
      title={copy.title}
      description={copy.body}
      confirmLabel={copy.confirm}
      loadingLabel={copy.working}
      cancelLabel={copy.cancel}
      variant={isDelete ? "danger" : "default"}
      loading={mutation.isPending}
      onConfirm={() => mutation.mutate({ id: shotId })}
      onCancel={() => {
        if (!mutation.isPending) onClose();
      }}
    />
  );
}
