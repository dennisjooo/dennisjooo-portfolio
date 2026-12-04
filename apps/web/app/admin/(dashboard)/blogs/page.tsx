"use client";

import { BlogBulkActions } from "@/components/admin/BlogBulkActions";
import { createBlogColumns } from "@/components/admin/columns/blogColumns";
import { createAdminListPage } from "@/components/admin/factories/createAdminListPage";
import type { Blog } from "@/lib/db/schema";

export default createAdminListPage<Blog>({
  entity: "blogs",
  title: "Editorial",
  titleAccent: "Content",
  subtitle: "Manage your digital garden",
  actionLabel: "Create New",
  countNoun: "items",
  spacing: "compact",
  enableSelect: true,
  createColumns: createBlogColumns,
  bulkActions: ({ selectedIds, handleBulkDelete, refresh, clearSelection }) =>
    selectedIds.size > 0 && (
      <BlogBulkActions
        selectedIds={selectedIds}
        onBulkDelete={handleBulkDelete}
        onComplete={refresh}
        onClearSelection={clearSelection}
      />
    ),
});
