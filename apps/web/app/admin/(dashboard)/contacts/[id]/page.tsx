"use client";

import ContactForm from "@/components/admin/forms/ContactForm";
import { createAdminEditPage } from "@/components/admin/factories/createAdminEditPage";
import type { Contact } from "@/lib/db/schema";

export default createAdminEditPage<Contact>({
  entity: "contacts",
  FormComponent: ContactForm,
  title: { accent: "Contact", subtitle: "Update contact details" },
});
