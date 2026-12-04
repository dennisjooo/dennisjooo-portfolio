"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { AdminFormLayout } from "@/components/admin/shared/AdminFormLayout";
import { formStyles } from "@/components/admin/shared/formStyles";
import { LoadingSpinner } from "@/components/admin/shared/LoadingSpinner";
import {
  ShotConfirmDialog,
  type ShotRemoval,
} from "@/components/shot-admin/shot-confirm-dialog";
import { ShotForm } from "@/components/shot-admin/shot-form";
import { useReactivateShot } from "@/components/shot-admin/use-reactivate-shot";
import { BackLink } from "@/components/shared/BackLink";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { useTRPC } from "@/lib/trpc/client";

export default function EditShotPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const trpc = useTRPC();
  const [removal, setRemoval] = useState<ShotRemoval | null>(null);
  const reactivate = useReactivateShot();
  // No cache and no background refetch: the form must start from the stored shot
  // and only move when a mutation here changes it.
  const query = useQuery(
    trpc.shots.adminById.queryOptions(
      { id },
      { staleTime: Infinity, gcTime: 0, retry: false },
    ),
  );

  if (query.isPending) return <LoadingSpinner />;
  if (!query.data) {
    return (
      <div className="space-y-4">
        <p className="font-mono text-sm text-muted-foreground">
          {query.error.message}
        </p>
        <BackLink href="/admin/shots">{SHOT_COPY.backToAdmin}</BackLink>
      </div>
    );
  }

  const shot = query.data;

  return (
    <AdminFormLayout
      title="Edit"
      titleAccent="Photo"
      subtitle={SHOT_COPY.statusNote[shot.recordStatus]}
    >
      <ShotForm
        shot={shot}
        secondaryAction={
          <div className="ml-auto flex flex-wrap items-center gap-3">
            {shot.recordStatus === "Active" ? (
              <button
                type="button"
                className={formStyles.cancelButton}
                onClick={() => setRemoval("hide")}
              >
                {SHOT_COPY.softDelete.trigger}
              </button>
            ) : (
              <button
                type="button"
                className={formStyles.cancelButton}
                disabled={reactivate.isPending}
                onClick={() => reactivate.mutate({ id: shot.id })}
              >
                {reactivate.isPending
                  ? SHOT_COPY.reactivate.working
                  : SHOT_COPY.reactivate.trigger}
              </button>
            )}
            <button
              type="button"
              className="border border-destructive px-6 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => setRemoval("delete")}
            >
              {SHOT_COPY.hardDelete.trigger}
            </button>
          </div>
        }
      />
      <ShotConfirmDialog
        shotId={shot.id}
        removal={removal}
        onClose={() => setRemoval(null)}
        onDone={
          removal === "delete" ? () => router.push("/admin/shots") : undefined
        }
      />
    </AdminFormLayout>
  );
}
