"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { openCommandPalette } from "@/components/command-palette/openCommandPalette";

export const CommandMenuTrigger = () => {
  const [shortcut, setShortcut] = useState("⌘K");

  useEffect(() => {
    const isWindows = /Windows/i.test(navigator.userAgent);
    if (isWindows) {
      setShortcut("Ctrl K");
    }
  }, []);

  const BASE_CLASSES =
    "flex size-11 items-center justify-center rounded-sm transition-colors duration-200 ease-out group focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) md:h-auto md:w-auto md:gap-2 md:px-3 md:py-1.5";
  const hoverClass = "hover:bg-secondary";

  return (
    <button
      onClick={openCommandPalette}
      className={`${BASE_CLASSES} text-foreground ${hoverClass}`}
      aria-label={`Open command menu (${shortcut})`}
    >
      <Search className="h-4 w-4" />
      <kbd className="pointer-events-none hidden h-5 items-center gap-1 rounded border bg-muted/30 px-1.5 font-mono text-xs font-medium whitespace-nowrap text-muted-foreground select-none lg:inline-flex">
        <span className="text-xs">{shortcut}</span>
      </kbd>
    </button>
  );
};
