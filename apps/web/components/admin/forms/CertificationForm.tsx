"use client";

import type { Certification } from "@/lib/db/schema";
import { formStyles } from "@/components/admin/shared/formStyles";
import { FormActions } from "@/components/admin/shared/FormActions";
import { FormField } from "@/components/admin/shared/FormField";
import { useImageUpload } from "@/components/admin/hooks/useImageUpload";
import { CERTIFICATIONS_FOLDER } from "@/lib/storage/paths";
import { useAdminEntityForm } from "@/components/admin/hooks/useAdminEntityForm";
import { CertificateFileField } from "./CertificateFileField";

interface CertificationFormProps {
  initialData?: Certification;
  onSubmit: (data: Partial<Certification>) => Promise<void>;
}

const defaultFormState = {
  title: "",
  issuer: "",
  date: new Date().getFullYear().toString(),
  description: "",
  link: "",
};

export default function CertificationForm({
  initialData,
  onSubmit,
}: CertificationFormProps) {
  const { formData, setField, submitting, handleSubmit } = useAdminEntityForm({
    defaults: defaultFormState,
    initialData,
    onSubmit,
  });

  const { uploading, onFileChange } = useImageUpload({
    folder: CERTIFICATIONS_FOLDER,
    onUploaded: (url) => setField("link", url),
  });

  return (
    <form
      onSubmit={handleSubmit}
      className={`${formStyles.panel} max-w-3xl space-y-6`}
    >
      <div className="space-y-4">
        <FormField label="Title">
          <input
            type="text"
            required
            className={formStyles.input}
            placeholder="e.g. Advanced Machine Learning Specialization"
            value={formData.title}
            onChange={(e) => setField("title", e.target.value)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Issuer">
            <input
              type="text"
              required
              className={formStyles.input}
              placeholder="e.g. Coursera / Stanford"
              value={formData.issuer}
              onChange={(e) => setField("issuer", e.target.value)}
            />
          </FormField>

          <FormField label="Year">
            <input
              type="text"
              required
              className={formStyles.input}
              placeholder="YYYY"
              value={formData.date}
              onChange={(e) => setField("date", e.target.value)}
            />
          </FormField>
        </div>

        <CertificateFileField
          link={formData.link}
          uploading={uploading}
          onLinkChange={(url) => setField("link", url)}
          onUpload={onFileChange}
        />

        <FormField label="Description">
          <textarea
            required
            rows={4}
            className={formStyles.input}
            placeholder="Brief summary of what was covered..."
            value={formData.description}
            onChange={(e) => setField("description", e.target.value)}
          />
        </FormField>
      </div>

      <FormActions
        loading={submitting || uploading}
        submitLabel={initialData ? "Update Record" : "Create Record"}
      />
    </form>
  );
}
