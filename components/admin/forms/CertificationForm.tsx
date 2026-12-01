"use client";

import type { Certification } from "@/lib/db/schema";
import { formStyles } from "@/components/admin/shared/formStyles";
import { FormActions } from "@/components/admin/shared/FormActions";
import { FormField } from "@/components/admin/shared/FormField";
import { useImageUpload } from "@/lib/hooks/domain/useImageUpload";
import { certificationsBlobFolder } from "@/lib/utils/blobPaths";
import {
  useAdminEntityForm,
  useAdminSubmitHandler,
} from "@/components/admin/hooks";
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
  const { formData, setFormData } = useAdminEntityForm(defaultFormState, {
    title: initialData?.title,
    issuer: initialData?.issuer,
    date: initialData?.date ?? defaultFormState.date,
    description: initialData?.description,
    link: initialData?.link,
  });
  const { submitting, handleFormSubmit } = useAdminSubmitHandler(onSubmit);

  const { uploading, upload } = useImageUpload({
    folder: certificationsBlobFolder(),
    onSuccess: (url) => setFormData((prev) => ({ ...prev, link: url })),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await upload(file);
  };

  return (
    <form
      onSubmit={handleFormSubmit(() => formData)}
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
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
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
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, issuer: e.target.value }))
              }
            />
          </FormField>

          <FormField label="Year">
            <input
              type="text"
              required
              className={formStyles.input}
              placeholder="YYYY"
              value={formData.date}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, date: e.target.value }))
              }
            />
          </FormField>
        </div>

        <CertificateFileField
          link={formData.link}
          uploading={uploading}
          onLinkChange={(url) =>
            setFormData((prev) => ({ ...prev, link: url }))
          }
          onUpload={handleUpload}
        />

        <FormField label="Description">
          <textarea
            required
            rows={4}
            className={formStyles.input}
            placeholder="Brief summary of what was covered..."
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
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
