"use client";

import WorkExperienceForm from "@/components/admin/forms/WorkExperienceForm";
import { createAdminNewPage } from "@/components/admin/factories";
import type { WorkExperience } from "@/lib/db/schema";

export default createAdminNewPage<WorkExperience>({
  entity: "workExperience",
  redirectTo: "/admin/work-experience",
  itemName: "work experience",
  FormComponent: WorkExperienceForm,
  title: {
    accent: "Experience",
    subtitle: "Add a new position or education entry",
  },
});
