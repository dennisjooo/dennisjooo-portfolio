"use client";

import { use } from "react";
import type { AdminFormEntityKey } from "@/components/admin/hooks/adminEntities";
import { useAdminForm } from "@/components/admin/hooks/useAdminForm";
import { AdminFormLayout } from "@/components/admin/shared/AdminFormLayout";
import { LoadingSpinner } from "@/components/admin/shared/LoadingSpinner";

interface EditPageConfig<T> {
  entity: AdminFormEntityKey;
  FormComponent: React.ComponentType<{
    initialData: T;
    onSubmit: (data: Partial<T>) => Promise<void>;
  }>;
  title: { accent: string; subtitle: string };
}

export function createAdminEditPage<T>({
  entity,
  FormComponent,
  title,
}: EditPageConfig<T>) {
  return function EditPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { data, loading, handleSubmit } = useAdminForm<T>(entity, id);

    if (loading) return <LoadingSpinner />;
    if (!data) return null;

    return (
      <AdminFormLayout
        title="Edit"
        titleAccent={title.accent}
        subtitle={title.subtitle}
      >
        <FormComponent initialData={data} onSubmit={handleSubmit} />
      </AdminFormLayout>
    );
  };
}
