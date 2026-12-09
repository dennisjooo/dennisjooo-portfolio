"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  DocumentTextIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  LinkIcon,
} from "@heroicons/react/24/outline";
import { formatRelativeTime } from "@/lib/utils/relativeTime";
import {
  ADMIN_FORM_ENTITIES,
  type AdminFormEntityKey,
} from "@/components/admin/hooks/adminEntities";
import { BLOG_TYPE_LABELS } from "@/lib/constants/blogStatus";
import { SkeletonBlock, SkeletonText } from "@/components/shared/SkeletonBlock";
import { useTRPC } from "@/lib/trpc/client";
import type { ActivityItem } from "./types";

const typeConfig: Record<
  ActivityItem["type"],
  {
    icon: typeof DocumentTextIcon;
    label: string;
    color: string;
    entity: AdminFormEntityKey;
  }
> = {
  blog: {
    icon: DocumentTextIcon,
    label: BLOG_TYPE_LABELS.blog,
    color: "text-accent",
    entity: "blogs",
  },
  project: {
    icon: DocumentTextIcon,
    label: BLOG_TYPE_LABELS.project,
    color: "text-foreground",
    entity: "blogs",
  },
  "work-experience": {
    icon: BriefcaseIcon,
    label: "Experience",
    color: "text-muted-foreground",
    entity: "workExperience",
  },
  certification: {
    icon: AcademicCapIcon,
    label: "Cert",
    color: "text-foreground/70",
    entity: "certifications",
  },
  contact: {
    icon: LinkIcon,
    label: "Contact",
    color: "text-accent/80",
    entity: "contacts",
  },
};

function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <SkeletonBlock className="size-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <SkeletonText className="text-sm" widths={["w-3/5"]} />
        <SkeletonText className="text-xs" widths={["w-2/5"]} />
      </div>
      <SkeletonBlock className="h-2.5 w-12 shrink-0" />
    </div>
  );
}

export function RecentActivity() {
  const trpc = useTRPC();
  const activityQuery = useQuery(trpc.admin.recentActivity.queryOptions());
  const items = activityQuery.data ?? [];
  const loading = activityQuery.isPending;

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <h3 className="border-b border-border/50 px-6 py-4 font-mono text-xs text-muted-foreground">
        02. Recent Activity
      </h3>

      <div className="scrollbar-thin max-h-[240px] scrollbar-thumb-border/40 scrollbar-track-transparent divide-y divide-border/30 overflow-y-auto">
        {loading &&
          Array.from({ length: 5 }, (_, i) => <SkeletonRow key={i} />)}

        {!loading && items.length === 0 && (
          <div className="px-6 py-8 text-center text-sm text-muted-foreground">
            No recent activity
          </div>
        )}

        {!loading &&
          items.map((item) => {
            const config = typeConfig[item.type];
            const Icon = config.icon;
            return (
              <Link
                key={item.id}
                href={`${ADMIN_FORM_ENTITIES[config.entity].path}/${item.id}`}
                className="group content-in flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/5"
              >
                <div
                  className={`shrink-0 rounded bg-muted/20 p-1.5 ${config.color}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium transition-colors group-hover:text-accent">
                    {item.title}
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className={config.color}>{config.label}</span>
                    {item.meta && (
                      <>
                        <span className="text-border">·</span>
                        <span>{item.meta}</span>
                      </>
                    )}
                  </p>
                </div>
                <span
                  className="shrink-0 font-mono text-[11px] text-muted-foreground/70"
                  title={new Date(item.updatedAt).toLocaleString()}
                >
                  {formatRelativeTime(item.updatedAt)}
                </span>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
