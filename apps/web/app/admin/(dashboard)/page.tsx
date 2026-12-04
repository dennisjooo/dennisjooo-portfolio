"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import {
  DashboardHeader,
  NavigationCards,
  SystemAnalytics,
  RecentActivity,
  ContentStats,
} from "@/components/admin/dashboard";
import { useStatusData } from "@/components/admin/hooks";
import { PlusIcon } from "@heroicons/react/24/outline";
import { adminCreateActions } from "@/lib/constants/adminNav";
import { useTRPC } from "@/lib/trpc/client";

export default function AdminDashboard() {
  const { user } = useUser();
  const { statusData, isLoading, error } = useStatusData();
  const trpc = useTRPC();
  const countsQuery = useQuery(trpc.admin.counts.queryOptions());
  const photosQuery = useQuery(trpc.shots.adminCounts.queryOptions());
  const photos = photosQuery.data;

  return (
    <div className="space-y-10">
      <DashboardHeader
        userName={user?.firstName}
        statusData={statusData}
        statusLoading={isLoading}
      />

      <ContentStats />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-6 md:gap-x-8 md:gap-y-3">
        {adminCreateActions.map((action, i) => (
          <Fragment key={action.href}>
            {i > 0 && (
              <span className="hidden text-border sm:inline-block">·</span>
            )}
            <Link
              href={action.href}
              className="group inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-accent"
            >
              <PlusIcon className="h-3 w-3" />
              {action.label}
            </Link>
          </Fragment>
        ))}
      </div>

      <NavigationCards
        counts={{
          ...countsQuery.data,
          ...(photos && { "/admin/shots": photos.live + photos.hidden }),
        }}
        countsLoading={countsQuery.isPending}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentActivity />
        <SystemAnalytics
          statusData={statusData}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
}
