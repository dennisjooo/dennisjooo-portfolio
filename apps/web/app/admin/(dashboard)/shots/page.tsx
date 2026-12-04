"use client";

import { createShotColumns } from "@/components/admin/columns/shotColumns";
import { createAdminListPage } from "@/components/admin/factories/createAdminListPage";
import type { ShotAdminDto } from "@/schemas/shot-dto";

export default createAdminListPage<ShotAdminDto & { order?: null }>({
  entity: "shots",
  title: "Photo",
  titleAccent: "Log",
  subtitle: "Everything on /shots",
  actionLabel: "New photo",
  countNoun: "photos",
  spacing: "compact",
  createColumns: createShotColumns,
});
