import { cn } from "@/lib/utils";

export function sidebarRowClass(isCollapsed: boolean, className: string) {
  return cn(
    "flex w-full items-center rounded py-2 text-muted-foreground transition-colors",
    isCollapsed ? "justify-center px-0" : "gap-3 pr-3 pl-[10px]",
    className,
  );
}

export function sidebarLabelClass(isCollapsed: boolean) {
  return cn(
    "font-mono text-xs whitespace-nowrap transition-colors duration-200",
    isCollapsed ? "w-0 overflow-hidden opacity-0" : "opacity-100",
  );
}
