"use client";

import type { AdminFormEntityKey } from "@/components/admin/hooks/adminEntities";
import { useAdminForm } from "@/components/admin/hooks/useAdminForm";
import { AdminFormLayout } from "@/components/admin/shared/AdminFormLayout";

interface NewPageConfig<T> {
  entity: AdminFormEntityKey;
  FormComponent: React.ComponentType<{
    onSubmit: (data: Partial<T>) => Promise<void>;
  }>;
  title: { accent: string; subtitle: string };
}

export function createAdminNewPage<T>({
  entity,
  FormComponent,
  title,
}: NewPageConfig<T>) {
  return function NewPage() {
    const { handleSubmit } = useAdminForm<T>(entity);

    return (
      <AdminFormLayout
        title="New"
        titleAccent={title.accent}
        subtitle={title.subtitle}
      >
        <FormComponent onSubmit={handleSubmit} />
      </AdminFormLayout>
    );
  };
}
