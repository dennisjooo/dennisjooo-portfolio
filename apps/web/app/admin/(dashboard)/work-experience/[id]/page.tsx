"use client";

import WorkExperienceForm from "@/components/admin/forms/WorkExperienceForm";
import { createAdminEditPage } from "@/components/admin/factories/createAdminEditPage";
import type { WorkExperience } from "@/lib/db/schema";

export default createAdminEditPage<WorkExperience>({
  entity: "workExperience",
  FormComponent: WorkExperienceForm,
  title: { accent: "Experience", subtitle: "Update position details" },
});
