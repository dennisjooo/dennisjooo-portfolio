"use client";

import { AdminSidebarBrand } from "./AdminSidebarBrand";
import { AdminSidebarNav } from "./AdminSidebarNav";
import { AdminSidebarFooter } from "./AdminSidebarFooter";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mounted: boolean;
}

export function AdminSidebar({
  collapsed,
  onToggle,
  mounted,
}: AdminSidebarProps) {
  const isCollapsed = mounted && collapsed;

  return (
    <aside
      className={`fixed top-0 left-0 z-40 hidden h-screen flex-col overflow-hidden border-r border-border bg-background lg:flex ${
        isCollapsed ? "w-16" : "w-56"
      }`}
    >
      <AdminSidebarBrand isCollapsed={isCollapsed} />
      <AdminSidebarNav isCollapsed={isCollapsed} />
      <AdminSidebarFooter isCollapsed={isCollapsed} onToggle={onToggle} />
    </aside>
  );
}
