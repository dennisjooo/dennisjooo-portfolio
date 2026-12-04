"use client";

import { createCertificationColumns } from "@/components/admin/columns/certificationColumns";
import { createAdminListPage } from "@/components/admin/factories/createAdminListPage";

export default createAdminListPage({
  entity: "certifications",
  title: "Certifications",
  titleAccent: "& Licenses",
  subtitle: "Academic and professional milestones",
  actionLabel: "Add New",
  createColumns: createCertificationColumns,
});
