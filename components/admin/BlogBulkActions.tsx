"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { siteToast } from "@/lib/ui/siteToast";
import { TrashIcon } from "@heroicons/react/24/outline";
import { BLOG_STATUS_LABELS } from "@/lib/constants/blogStatus";
import { BLOG_STATUSES } from "@/lib/types/blog";
import { useTRPCClient } from "@/lib/trpc/client";

interface BlogBulkActionsProps {
  selectedIds: Set<string>;
  onBulkDelete: () => void;
  onComplete: () => Promise<void>;
  onClearSelection: () => void;
}

export function BlogBulkActions({
  selectedIds,
  onBulkDelete,
  onComplete,
  onClearSelection,
}: BlogBulkActionsProps) {
  const trpcClient = useTRPCClient();
  const [bulkStatus, setBulkStatus] = useState("");
  const [bulkPublishAt, setBulkPublishAt] = useState("");

  const updateMutation = useMutation({
    mutationFn: () =>
      trpcClient.blogs.updateManyStatus.mutate({
        ids: Array.from(selectedIds),
        status: bulkStatus as (typeof BLOG_STATUSES)[number],
        publishAt: bulkStatus === "scheduled" ? bulkPublishAt : null,
      }),
    onSuccess: async (result) => {
      if (result.updated > 0) {
        siteToast.success(
          `${result.updated} blog${result.updated > 1 ? "s" : ""} updated`,
        );
        await onComplete();
      }
      if (result.updated < selectedIds.size) {
        siteToast.error(
          `${selectedIds.size - result.updated} failed to update`,
        );
      }
    },
    onError: (error) => {
      console.error("Bulk status update error:", error);
      siteToast.error("Something went wrong");
    },
    onSettled: () => {
      setBulkStatus("");
      setBulkPublishAt("");
      onClearSelection();
    },
  });

  const handleBulkStatusUpdate = () => {
    if (selectedIds.size === 0) return;
    if (!bulkStatus) {
      siteToast.error("Select a status to apply");
      return;
    }
    if (bulkStatus === "scheduled" && !bulkPublishAt) {
      siteToast.error("Pick a publish date for scheduled posts");
      return;
    }
    updateMutation.mutate();
  };

  if (selectedIds.size === 0) return null;

  return (
    <div className="animate-fade-in flex items-center gap-4 rounded-lg border border-border bg-muted/30 px-4 py-2.5">
      <span className="text-sm font-medium">{selectedIds.size} selected</span>
      <div className="flex items-center gap-2">
        <select
          value={bulkStatus}
          onChange={(e) => setBulkStatus(e.target.value)}
          className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/20"
        >
          <option value="">Set status...</option>
          {BLOG_STATUSES.map((status) => (
            <option key={status} value={status}>
              {BLOG_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        {bulkStatus === "scheduled" && (
          <input
            type="datetime-local"
            value={bulkPublishAt}
            onChange={(e) => setBulkPublishAt(e.target.value)}
            className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/20"
          />
        )}
        <button
          type="button"
          onClick={handleBulkStatusUpdate}
          disabled={updateMutation.isPending}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-foreground/5 disabled:opacity-50"
        >
          {updateMutation.isPending ? "Updating..." : "Update Status"}
        </button>
      </div>
      <button
        type="button"
        onClick={onBulkDelete}
        className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
      >
        <TrashIcon className="h-3.5 w-3.5" />
        Delete Selected
      </button>
    </div>
  );
}
