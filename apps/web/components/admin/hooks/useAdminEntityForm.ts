"use client";

import { useState, type FormEvent } from "react";
import { useFormDirty } from "./unsavedChanges";

export function useAdminEntityForm<T extends Record<string, unknown>>({
  defaults,
  initialData,
  onSubmit,
  toData = (formData) => formData,
}: {
  defaults: T;
  initialData?: { [K in keyof T]?: T[K] | null };
  onSubmit: (data: T) => Promise<void>;
  toData?: (formData: T) => T;
}) {
  const [formData, setFormData] = useState<T>(
    () =>
      Object.fromEntries(
        Object.entries(defaults).map(([key, value]) => [
          key,
          initialData?.[key] ?? value,
        ]),
      ) as T,
  );
  const [submitting, setSubmitting] = useState(false);

  useFormDirty(formData);

  const setField = <K extends keyof T>(key: K, value: T[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(toData(formData));
    } catch (error) {
      // useAdminForm has already told the user.
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return { formData, setField, submitting, handleSubmit };
}
