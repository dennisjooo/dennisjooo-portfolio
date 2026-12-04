"use client";

import type { Contact } from "@/lib/db/schema";
import { CONTACT_ICON_OPTIONS } from "@/lib/constants/contactIcons";
import { formStyles } from "@/components/admin/shared/formStyles";
import { Select } from "@/components/admin/shared/Select";
import { FormActions } from "@/components/admin/shared/FormActions";
import { FormField } from "@/components/admin/shared/FormField";
import { useAdminEntityForm } from "@/components/admin/hooks/useAdminEntityForm";

interface ContactFormProps {
  initialData?: Contact;
  onSubmit: (data: Partial<Contact>) => Promise<void>;
}

const defaultFormState: {
  label: string;
  href: string;
  icon: Contact["icon"];
  order: number;
} = {
  label: "",
  href: "",
  icon: "mail",
  order: 0,
};

export default function ContactForm({
  initialData,
  onSubmit,
}: ContactFormProps) {
  const { formData, setField, submitting, handleSubmit } = useAdminEntityForm({
    defaults: defaultFormState,
    initialData,
    onSubmit,
  });

  return (
    <form
      onSubmit={handleSubmit}
      className={`${formStyles.panel} max-w-3xl space-y-6`}
    >
      <div className="space-y-4">
        <FormField label="Label">
          <input
            type="text"
            required
            className={formStyles.input}
            placeholder="e.g. Email, GitHub, LinkedIn"
            value={formData.label}
            onChange={(e) => setField("label", e.target.value)}
          />
        </FormField>

        <FormField label="URL / Link">
          <input
            type="text"
            required
            className={formStyles.input}
            placeholder="e.g. mailto:email@example.com or https://github.com/username"
            value={formData.href}
            onChange={(e) => setField("href", e.target.value)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField label="Icon">
            <Select
              required
              name="icon"
              aria-label="Icon"
              value={formData.icon}
              onChange={(value) =>
                setField("icon", value as typeof formData.icon)
              }
              options={CONTACT_ICON_OPTIONS}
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
      </div>

      <FormActions
        loading={submitting}
        submitLabel={initialData ? "Update Contact" : "Create Contact"}
      />
    </form>
  );
}
