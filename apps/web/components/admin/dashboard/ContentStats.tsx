"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BLOG_STATUSES, type BlogStatus } from "@/lib/types/blog";
import { SkeletonBlock } from "@/components/shared/SkeletonBlock";
import { useTRPC } from "@/lib/trpc/client";

type BlogCounts = Record<BlogStatus, number>;

const EMPTY_COUNTS = Object.fromEntries(
  BLOG_STATUSES.map((status) => [status, 0]),
) as BlogCounts;

function StatPill({
  label,
  count,
  href,
  color,
  loading,
}: {
  label: string;
  count: number;
  href: string;
  color: string;
  loading: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-start gap-1 transition-opacity hover:opacity-70"
    >
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
        <span className="font-sans text-3xl font-bold tabular-nums">
          {loading ? (
            <SkeletonBlock className="inline-block h-6 w-8 align-middle" />
          ) : (
            <span className="content-in">{count}</span>
          )}
        </span>
      </div>
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
    </Link>
  );
}

export function ContentStats() {
  const trpc = useTRPC();
  const countsQuery = useQuery(trpc.blogs.countsByStatus.queryOptions());
  const counts = { ...EMPTY_COUNTS, ...countsQuery.data };
  const loading = countsQuery.isPending;
  const photosQuery = useQuery(trpc.shots.adminCounts.queryOptions());

  return (
    <div className="space-y-3">
      <h3 className="font-mono text-xs text-muted-foreground">
        01. Content Pipeline
      </h3>
      <div className="flex flex-wrap items-center gap-6">
        <StatPill
          label="Drafts"
          count={counts.draft}
          href="/admin/blogs?status=draft"
          color="bg-muted-foreground"
          loading={loading}
        />
        <div className="h-8 w-px bg-border/50" />
        <StatPill
          label="Scheduled"
          count={counts.scheduled}
          href="/admin/blogs?status=scheduled"
          color="bg-accent"
          loading={loading}
        />
        <div className="h-8 w-px bg-border/50" />
        <StatPill
          label="Published"
          count={counts.published}
          href="/admin/blogs?status=published"
          color="bg-foreground"
          loading={loading}
        />
        <div className="h-8 w-px bg-border/50" />
        <StatPill
          label="Photos live"
          count={photosQuery.data?.live ?? 0}
          href="/admin/shots?status=Active"
          color="bg-foreground"
          loading={photosQuery.isPending}
        />
        <div className="h-8 w-px bg-border/50" />
        <StatPill
          label="Photos hidden"
          count={photosQuery.data?.hidden ?? 0}
          href="/admin/shots?status=Deactive"
          color="bg-muted-foreground"
          loading={photosQuery.isPending}
        />
      </div>
    </div>
  );
}
