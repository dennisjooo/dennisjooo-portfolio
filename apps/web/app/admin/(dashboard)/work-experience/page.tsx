"use client";

import { createWorkExperienceColumns } from "@/components/admin/columns/workExperienceColumns";
import { createAdminListPage } from "@/components/admin/factories/createAdminListPage";

export default createAdminListPage({
  entity: "workExperience",
  title: "Work",
  titleAccent: "Experience",
  subtitle: "Career timeline and education",
  actionLabel: "Add New",
  createColumns: createWorkExperienceColumns,
});
