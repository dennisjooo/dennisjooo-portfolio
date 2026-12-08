"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { openCommandPalette } from "@/components/command-palette/openCommandPalette";
import { cn } from "@/lib/utils";
import { navButtonClassName } from "./navButtonClassName";

export const CommandMenuTrigger = () => {
  const [shortcut, setShortcut] = useState("⌘K");

  useEffect(() => {
    const isWindows = /Windows/i.test(navigator.userAgent);
    if (isWindows) {
      setShortcut("Ctrl K");
    }
  }, []);

  return (
    <button
      onClick={openCommandPalette}
      // On desktop the button is already 32px tall, so its fill needs no inset.
      className={cn(
        navButtonClassName,
        "md:h-8 md:w-auto md:gap-2 md:px-3 md:before:inset-0",
      )}
      aria-label={`Open command menu (${shortcut})`}
    >
      <Search className="h-4 w-4" />
      <kbd className="pointer-events-none hidden h-5 items-center gap-1 rounded border bg-muted/30 px-1.5 font-mono text-xs font-medium whitespace-nowrap text-muted-foreground select-none lg:inline-flex">
        <span className="text-xs">{shortcut}</span>
      </kbd>
    </button>
  );
};
