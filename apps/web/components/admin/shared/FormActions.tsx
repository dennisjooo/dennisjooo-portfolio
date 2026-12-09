"use client";

import { useRouter } from "next/navigation";
import { formStyles } from "./formStyles";
import { useUnsavedChanges } from "@/components/admin/hooks/unsavedChanges";
import { BusyLabel } from "@/components/loader/BusyLabel";

interface FormActionsProps {
  loading: boolean;
  submitLabel?: string;
}

export function FormActions({
  loading,
  submitLabel = "Save",
}: FormActionsProps) {
  const router = useRouter();
  const { requestNavigation } = useUnsavedChanges();

  const handleCancel = () => requestNavigation(() => router.back());

  return (
    <div className="flex justify-end gap-4 pt-6">
      <button
        type="button"
        onClick={handleCancel}
        className={formStyles.cancelButton}
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={loading}
        className={formStyles.submitButton}
      >
        <BusyLabel busy={loading}>
          {loading ? "Saving..." : submitLabel}
        </BusyLabel>
      </button>
    </div>
  );
}
