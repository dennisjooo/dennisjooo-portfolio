"use client";

import { createContactColumns } from "@/components/admin/columns/contactColumns";
import { createAdminListPage } from "@/components/admin/factories/createAdminListPage";

export default createAdminListPage({
  entity: "contacts",
  title: "Contacts",
  titleAccent: "& Socials",
  subtitle: "Manage your contact links and social profiles",
  actionLabel: "Add New",
  createColumns: createContactColumns,
});
