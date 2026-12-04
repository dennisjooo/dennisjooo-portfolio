"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  processProjects,
  processShots,
  processWorkExperience,
} from "@/lib/command-palette/utils";
import { useTRPC } from "@/lib/trpc/client";

export function useCommandPaletteSearchIndex(open: boolean) {
  const trpc = useTRPC();
  const indexQuery = useQuery({
    ...trpc.searchIndex.get.queryOptions(),
    enabled: open,
  });

  const projects = React.useMemo(
    () => processProjects(indexQuery.data?.projects ?? []),
    [indexQuery.data?.projects],
  );
  const workExperience = React.useMemo(
    () => processWorkExperience(indexQuery.data?.workExperience ?? []),
    [indexQuery.data?.workExperience],
  );

  const shots = React.useMemo(
    () => processShots(indexQuery.data?.shots ?? []),
    [indexQuery.data?.shots],
  );

  return { projects, workExperience, shots };
}

export function useCommandPaletteShortcut(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>,
) {
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    const openPalette = () => setOpen(true);

    document.addEventListener("keydown", down);
    document.addEventListener("openCommandPalette", openPalette);
    return () => {
      document.removeEventListener("keydown", down);
      document.removeEventListener("openCommandPalette", openPalette);
    };
  }, [setOpen]);
}
