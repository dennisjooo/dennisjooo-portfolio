"use client";

import { sidebarLabelClass, sidebarRowClass } from "./sidebarRow";
import Link from "next/link";
import {
  PowerIcon,
  ArrowTopRightOnSquareIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { SignOutButton } from "@clerk/nextjs";
import { AdminThemeToggle } from "./AdminThemeToggle";

interface AdminSidebarFooterProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function AdminSidebarFooter({
  isCollapsed,
  onToggle,
}: AdminSidebarFooterProps) {
  return (
    <div className="space-y-1 border-t border-border p-3">
      <AdminThemeToggle isCollapsed={isCollapsed} />

      <SignOutButton>
        <button
          className={sidebarRowClass(
            isCollapsed,
            "hover:bg-destructive/10 hover:text-destructive",
          )}
        >
          <PowerIcon className="h-4 w-4 shrink-0" />
          <span className={sidebarLabelClass(isCollapsed)}>Sign Out</span>
        </button>
      </SignOutButton>

      <Link
        href="/"
        className={sidebarRowClass(isCollapsed, "hover:text-foreground")}
      >
        <ArrowTopRightOnSquareIcon className="h-4 w-4 shrink-0" />
        <span className={sidebarLabelClass(isCollapsed)}>Exit to Site</span>
      </Link>

      <button
        onClick={onToggle}
        className={sidebarRowClass(isCollapsed, "py-1.5 hover:text-foreground")}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <ChevronRightIcon className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <>
            <ChevronLeftIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="font-mono text-xs whitespace-nowrap">
              Collapse
            </span>
          </>
        )}
      </button>
    </div>
  );
}
