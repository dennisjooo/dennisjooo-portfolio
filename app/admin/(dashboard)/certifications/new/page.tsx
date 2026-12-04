"use client";

import CertificationForm from "@/components/admin/forms/CertificationForm";
import { createAdminNewPage } from "@/components/admin/factories";
import type { Certification } from "@/lib/db/schema";

export default createAdminNewPage<Certification>({
  entity: "certifications",
  redirectTo: "/admin/certifications",
  itemName: "certification",
  FormComponent: CertificationForm,
  title: {
    accent: "Certification",
    subtitle: "Add a new credential or achievement",
  },
});
