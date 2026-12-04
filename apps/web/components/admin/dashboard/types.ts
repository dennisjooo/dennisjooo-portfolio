import type { RouterOutputs } from "@/lib/trpc/router";

export type StatusData = RouterOutputs["status"]["get"];
export type ServiceStatus = StatusData["database"];
export type ActivityItem = RouterOutputs["admin"]["recentActivity"][number];
