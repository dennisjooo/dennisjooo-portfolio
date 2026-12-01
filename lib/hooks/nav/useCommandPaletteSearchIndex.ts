"use client";

import * as React from "react";
import {
  processProjects,
  processWorkExperience,
  type ProcessedProject,
  type ProcessedWorkExperience,
} from "@/lib/command-palette/utils";

type ProjectRow = {
  title: string;
  description: string;
  slug?: string | null;
  type: string;
  blogPost?: string;
};

type SearchIndexPayload = {
  success?: boolean;
  data?: {
    projects?: ProjectRow[];
    workExperience?: ProcessedWorkExperience[];
  };
};

type ListPayload = {
  data?: ProjectRow[] | ProcessedWorkExperience[];
};

async function readJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function useCommandPaletteSearchIndex(open: boolean) {
  const [projects, setProjects] = React.useState<ProcessedProject[]>([]);
  const [workExperience, setWorkExperience] = React.useState<
    ProcessedWorkExperience[]
  >([]);
  const loadAttempted = React.useRef(false);

  React.useEffect(() => {
    if (!open || loadAttempted.current) {
      return;
    }
    loadAttempted.current = true;

    void (async () => {
      try {
        const index = await readJson<SearchIndexPayload>(
          await fetch("/api/search-index"),
        );
        if (index?.success && index.data) {
          setProjects(processProjects(index.data.projects ?? []));
          setWorkExperience(
            processWorkExperience(index.data.workExperience ?? []),
          );
          return;
        }

        const [blogsData, workData] = await Promise.all([
          readJson<ListPayload>(await fetch("/api/blogs")),
          readJson<ListPayload>(await fetch("/api/work-experience")),
        ]);
        if (Array.isArray(blogsData?.data)) {
          setProjects(processProjects(blogsData.data as ProjectRow[]));
        }
        if (Array.isArray(workData?.data)) {
          setWorkExperience(
            processWorkExperience(workData.data as ProcessedWorkExperience[]),
          );
        }
      } catch {
        // Palette still works for navigation without indexed posts.
      }
    })();
  }, [open]);

  return { projects, workExperience };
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
