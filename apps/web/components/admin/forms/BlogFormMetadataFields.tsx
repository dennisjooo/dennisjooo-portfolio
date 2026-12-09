import type { BlogFormData } from "@/components/admin/hooks/useBlogForm";
import { fromDateTimeLocal, toDateTimeLocal } from "@/lib/utils/dateTimeLocal";
import { formStyles } from "@/components/admin/shared/formStyles";
import { FormField } from "@/components/admin/shared/FormField";
import { Select } from "@/components/admin/shared/Select";
import type { BlogStatus, BlogType } from "@/lib/types/blog";
import {
  BLOG_STATUS_LABELS,
  BLOG_TYPE_LABELS,
} from "@/lib/constants/blogStatus";
import { BLOG_STATUSES, BLOG_TYPES } from "@/lib/types/blog";

interface BlogFormMetadataFieldsProps {
  formData: BlogFormData;
  setField: <K extends keyof BlogFormData>(
    key: K,
    value: BlogFormData[K],
  ) => void;
  setTitle: (title: string) => void;
  setSlug: (slug: string) => void;
}

export function BlogFormMetadataFields({
  formData,
  setField,
  setTitle,
  setSlug,
}: BlogFormMetadataFieldsProps) {
  const publishAtString = formData.publishAt
    ? toDateTimeLocal(formData.publishAt)
    : "";

  return (
    <div className="space-y-6">
      <FormField label="Title">
        <input
          type="text"
          required
          value={formData.title}
          onChange={(e) => setTitle(e.target.value)}
          className={formStyles.input}
          placeholder="Enter a catchy title..."
        />
      </FormField>

      <FormField label="Slug (Optional)">
        <input
          type="text"
          value={formData.slug ?? ""}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="auto-generated-from-title"
          className={`${formStyles.input} font-mono text-sm`}
        />
      </FormField>

      <FormField label="Old slugs that redirect here (one per line)">
        <textarea
          rows={2}
          value={formData.oldSlugs.join("\n")}
          onChange={(e) => setField("oldSlugs", e.target.value.split("\n"))}
          className={`${formStyles.input} font-mono text-sm`}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="Type">
          <Select
            aria-label="Type"
            value={formData.type ?? "blog"}
            onChange={(value) => setField("type", value as BlogType)}
            options={BLOG_TYPES.map((type) => ({
              value: type,
              label: BLOG_TYPE_LABELS[type],
            }))}
          />
        </FormField>

        <FormField label="Status">
          <Select
            aria-label="Status"
            value={formData.status ?? "draft"}
            onChange={(value) => setField("status", value as BlogStatus)}
            options={BLOG_STATUSES.map((status) => ({
              value: status,
              label: BLOG_STATUS_LABELS[status],
            }))}
          />
        </FormField>
      </div>

      <div
        className={`grid gap-4 ${formData.status === "scheduled" ? "grid-cols-2" : "grid-cols-1"}`}
      >
        <FormField label="Date">
          <input
            type="date"
            required
            value={formData.date}
            onChange={(e) => setField("date", e.target.value)}
            className={formStyles.input}
          />
        </FormField>

        {formData.status === "scheduled" && (
          <FormField label="Publish At">
            <input
              type="datetime-local"
              value={publishAtString}
              onChange={(e) =>
                setField("publishAt", fromDateTimeLocal(e.target.value))
              }
              required
              className={formStyles.input}
            />
          </FormField>
        )}
      </div>

      <FormField label="Description">
        <textarea
          required
          rows={3}
          value={formData.description}
          onChange={(e) => setField("description", e.target.value)}
          className={formStyles.input}
          placeholder="Short summary for preview cards..."
        />
      </FormField>
    </div>
  );
}
