"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { AdminSidebar } from "./AdminSidebar";

const STORAGE_KEY = "admin-sidebar-collapsed";

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem(STORAGE_KEY) === "true");
  }, []);

  const toggle = () => {
    localStorage.setItem(STORAGE_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };

  return (
    <>
      <AdminSidebar collapsed={collapsed} onToggle={toggle} />
      <main
        className={cn(
          "relative z-10 min-h-screen min-w-0 flex-1 p-6 transition-[margin] duration-300 ease-in-out md:p-10 lg:p-14",
          collapsed ? "lg:ml-16" : "lg:ml-56",
        )}
      >
        {children}
      </main>
    </>
  );
}
