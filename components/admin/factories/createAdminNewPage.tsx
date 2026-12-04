"use client";

import { AdminFormLayout } from "@/components/admin/shared";
import { useAdminForm } from "@/components/admin/hooks";
import type { AdminListEntity } from "@/components/admin/hooks/adminListTypes";

interface NewPageConfig<T> {
  entity: AdminListEntity;
  redirectTo: string;
  itemName: string;
  FormComponent: React.ComponentType<{
    onSubmit: (data: Partial<T>) => Promise<void>;
  }>;
  title: { accent: string; subtitle: string };
}

export function createAdminNewPage<T>(config: NewPageConfig<T>) {
  const { entity, redirectTo, itemName, FormComponent, title } = config;

  return function NewPage() {
    const { handleSubmit } = useAdminForm<T>({
      entity,
      redirectTo,
      itemName,
    });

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
