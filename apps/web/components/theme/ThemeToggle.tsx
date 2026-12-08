"use client";

import { BsSun, BsMoon } from "react-icons/bs";
import { cn } from "@/lib/utils";
import { useThemeTransition } from "@/components/theme/useThemeTransition";
import { navButtonClassName } from "@/components/layout/navbar/navButtonClassName";

export const ThemeToggle = ({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"button">) => {
  const { mounted, isDark, buttonRef, toggleTheme } = useThemeTransition();

  if (!mounted) {
    return (
      <button
        className={cn(navButtonClassName, className)}
        aria-label="Toggle theme"
      >
        <div className="h-5 w-5" />
      </button>
    );
  }

  return (
    <button
      ref={buttonRef}
      onClick={toggleTheme}
      className={cn(navButtonClassName, className)}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      {...props}
    >
      <div className="relative h-5 w-5">
        {isDark ? (
          <BsSun className="h-5 w-5 text-foreground transition-opacity duration-200" />
        ) : (
          <BsMoon className="h-5 w-5 text-foreground transition-opacity duration-200" />
        )}
      </div>
      <span className="sr-only">Toggle theme</span>
    </button>
  );
};
