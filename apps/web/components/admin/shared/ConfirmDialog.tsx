"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BusyLabel } from "@/components/loader/BusyLabel";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
  variant?: "danger" | "default";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loadingLabel = "Deleting...",
  variant = "default",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onCancel();
      }}
    >
      <DialogContent className="max-w-md gap-0 rounded-2xl border border-border border-border/50 bg-background p-8">
        <DialogHeader className="space-y-3">
          <DialogTitle className="font-serif text-2xl tracking-tight text-foreground">
            {title}
          </DialogTitle>
          <DialogDescription className="max-w-[95%] text-base leading-relaxed text-muted-foreground/80">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row justify-end gap-3 pt-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-border px-5 py-2 font-sans text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={
              variant === "danger"
                ? "rounded-lg bg-destructive px-5 py-2 font-sans text-xs font-bold text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:opacity-50"
                : "rounded-lg bg-primary px-5 py-2 font-sans text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            }
          >
            <BusyLabel busy={loading}>
              {loading ? loadingLabel : confirmLabel}
            </BusyLabel>
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
