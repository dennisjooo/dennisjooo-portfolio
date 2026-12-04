"use client";

import type { WorkExperience } from "@/lib/db/schema";
import { WORK_FOLDER } from "@/lib/storage/paths";
import { FormField } from "@/components/admin/shared/FormField";
import { formStyles } from "@/components/admin/shared/formStyles";
import { FormActions } from "@/components/admin/shared/FormActions";
import { useImageUpload } from "@/components/admin/hooks/useImageUpload";
import { useAdminEntityForm } from "@/components/admin/hooks/useAdminEntityForm";
import { cn } from "@/lib/utils";
import { CompanyLogoField } from "./CompanyLogoField";
import { ResponsibilityList } from "./ResponsibilityList";

interface WorkExperienceFormProps {
  initialData?: WorkExperience;
  onSubmit: (data: Partial<WorkExperience>) => Promise<void>;
}

const defaultFormState = {
  title: "",
  company: "",
  date: "",
  imageSrc: "",
  responsibilities: [""],
  order: 0,
};

export default function WorkExperienceForm({
  initialData,
  onSubmit,
}: WorkExperienceFormProps) {
  const { formData, setField, submitting, handleSubmit } = useAdminEntityForm({
    defaults: defaultFormState,
    initialData,
    onSubmit,
    toData: (data) => ({
      ...data,
      responsibilities: data.responsibilities.filter((r) => r.trim() !== ""),
    }),
  });

  const { uploading, onFileChange } = useImageUpload({
    folder: WORK_FOLDER,
    onUploaded: (url) => setField("imageSrc", url),
  });

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(formStyles.panel, "max-w-3xl space-y-6")}
    >
      <CompanyLogoField
        imageSrc={formData.imageSrc}
        uploading={uploading}
        onUpload={onFileChange}
        onUrlChange={(url) => setField("imageSrc", url)}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField label="Job Title">
          <input
            type="text"
            required
            className={formStyles.input}
            placeholder="e.g. AI/ML Engineer"
            value={formData.title}
            onChange={(e) => setField("title", e.target.value)}
          />
        </FormField>

        <FormField label="Company">
          <input
            type="text"
            required
            className={formStyles.input}
            placeholder="e.g. Sinar Mas Land"
            value={formData.company}
            onChange={(e) => setField("company", e.target.value)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField label="Date Range">
          <input
            type="text"
            required
            className={formStyles.input}
            placeholder="e.g. February 2024 - Now"
            value={formData.date}
            onChange={(e) => setField("date", e.target.value)}
          />
        </FormField>

        <FormField label="Display Order" hint="Lower numbers appear first">
          <input
            type="number"
            className={formStyles.input}
            placeholder="0"
            value={formData.order}
            onChange={(e) => setField("order", parseInt(e.target.value) || 0)}
          />
        </FormField>
      </div>

      <ResponsibilityList
        value={formData.responsibilities}
        onChange={(next) => setField("responsibilities", next)}
      />

      <FormActions
        loading={submitting}
        submitLabel={initialData ? "Update Record" : "Create Record"}
      />
    </form>
  );
}
