"use client";

import { createShotColumns } from "@/components/admin/columns/shotColumns";
import { createAdminListPage } from "@/components/admin/factories";
import { ShotListToolbar } from "@/components/admin/ShotListToolbar";
import { deleteDialogDescription } from "@/components/admin/shared/deleteDialogDescription";
import { RECORD_STATUSES } from "@/schemas/record-status";
import type { ShotAdminDto } from "@/schemas/shot-dto";

export default createAdminListPage<ShotAdminDto & { order?: null }>({
  entity: "shots",
  pageSize: 10,
  itemName: "photo",
  deleteSuccessMessage: "Photo hidden",
  spacing: "compact",
  statuses: RECORD_STATUSES,
  header: {
    title: "Photo",
    titleAccent: "Log",
    subtitle: "Everything on /shots",
    actionHref: "/admin/shots/new",
    actionLabel: "New photo",
  },
  deleteDialog: {
    title: "Hide photo",
    description: deleteDialogDescription("photo"),
  },
  getSubtitle: ({ totalItems }) =>
    `Everything on /shots${totalItems ? ` · ${totalItems} photos` : ""}`,
  toolbar: ({ searchQuery, filters, handleSearch, handleFilter }) => (
    <ShotListToolbar
      searchQuery={searchQuery}
      filters={filters}
      onSearch={handleSearch}
      onFilter={handleFilter}
    />
  ),
  createColumns: createShotColumns,
});
