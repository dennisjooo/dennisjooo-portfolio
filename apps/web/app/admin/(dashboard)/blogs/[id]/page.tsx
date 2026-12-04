"use client";

import { BlogForm } from "@/components/admin/forms/BlogForm";
import { createAdminEditPage } from "@/components/admin/factories/createAdminEditPage";
import type { Blog } from "@/lib/db/schema";

export default createAdminEditPage<Blog>({
  entity: "blogs",
  FormComponent: BlogForm,
  title: { accent: "Content", subtitle: "Refine your masterpiece" },
});
