"use client";

import { BlogForm } from "@/components/admin/forms/BlogForm";
import { createAdminNewPage } from "@/components/admin/factories/createAdminNewPage";
import type { Blog } from "@/lib/db/schema";

export default createAdminNewPage<Blog>({
  entity: "blogs",
  FormComponent: BlogForm,
  title: { accent: "Entry", subtitle: "Compose a new blog post or project" },
});
