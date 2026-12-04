"use client";

import { sidebarLabelClass, sidebarRowClass } from "./sidebarRow";
import { BsSun, BsMoon } from "react-icons/bs";
import { useThemeTransition } from "@/components/theme/useThemeTransition";

interface AdminThemeToggleProps {
  isCollapsed: boolean;
}

export function AdminThemeToggle({ isCollapsed }: AdminThemeToggleProps) {
  const { mounted, isDark, buttonRef, toggleTheme } = useThemeTransition();
  const Icon = mounted && isDark ? BsSun : BsMoon;

  return (
    <button
      ref={buttonRef}
      onClick={toggleTheme}
      className={sidebarRowClass(isCollapsed, "hover:text-foreground")}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className={sidebarLabelClass(isCollapsed)}>
        {mounted ? (isDark ? "Light Mode" : "Dark Mode") : "Theme"}
      </span>
    </button>
  );
}
