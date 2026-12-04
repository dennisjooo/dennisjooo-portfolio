"use client";

import CertificationForm from "@/components/admin/forms/CertificationForm";
import { createAdminEditPage } from "@/components/admin/factories/createAdminEditPage";
import type { Certification } from "@/lib/db/schema";

export default createAdminEditPage<Certification>({
  entity: "certifications",
  FormComponent: CertificationForm,
  title: { accent: "Certification", subtitle: "Update credential details" },
});
