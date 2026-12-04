"use client";

import ContactForm from "@/components/admin/forms/ContactForm";
import { createAdminNewPage } from "@/components/admin/factories/createAdminNewPage";
import type { Contact } from "@/lib/db/schema";

export default createAdminNewPage<Contact>({
  entity: "contacts",
  FormComponent: ContactForm,
  title: {
    accent: "Contact",
    subtitle: "Add a new contact link or social profile",
  },
});
