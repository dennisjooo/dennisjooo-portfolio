"use client";

import * as React from "react";
import {
  getContextSnippet,
  matchesSearch,
  type FilteredProject,
  type FilteredShot,
  type FilteredWorkExperience,
  type ProcessedProject,
  type ProcessedShot,
  type ProcessedWorkExperience,
  type SearchOptions,
} from "@/lib/command-palette/utils";

export type SearchScope = "all" | "projects" | "work" | "shots";
export type { FilteredProject, FilteredShot, FilteredWorkExperience };

export function useCommandPaletteFiltering(
  search: string,
  searchScope: SearchScope,
  searchOptions: SearchOptions,
  projects: ProcessedProject[],
  workExperience: ProcessedWorkExperience[],
  shots: ProcessedShot[],
) {
  const filteredProjects = React.useMemo((): FilteredProject[] => {
    if (!search.trim() || !["all", "projects"].includes(searchScope)) return [];

    const term = search.trim();

    return projects
      .map((project) => {
        if (!matchesSearch(project.rawContent, term, searchOptions))
          return null;

        const context = getContextSnippet(
          project.rawContent,
          term,
          searchOptions,
        );
        return { ...project, context };
      })
      .filter((p): p is FilteredProject => p !== null);
  }, [projects, search, searchOptions, searchScope]);

  const filteredWorkExperience = React.useMemo((): FilteredWorkExperience[] => {
    if (!search.trim() || !["all", "work"].includes(searchScope)) return [];

    const term = search.trim();

    return workExperience
      .map((work) => {
        if (!matchesSearch(work.rawContent, term, searchOptions)) return null;

        const context = getContextSnippet(work.rawContent, term, searchOptions);
        return { ...work, context };
      })
      .filter((w): w is FilteredWorkExperience => w !== null);
  }, [search, searchOptions, searchScope, workExperience]);

  const filteredShots = React.useMemo((): FilteredShot[] => {
    if (!search.trim() || !["all", "shots"].includes(searchScope)) return [];

    const term = search.trim();

    return shots
      .filter((shot) => matchesSearch(shot.rawContent, term, searchOptions))
      .map((shot) => ({
        ...shot,
        context: getContextSnippet(shot.rawContent, term, searchOptions),
      }));
  }, [search, searchOptions, searchScope, shots]);

  return { filteredProjects, filteredWorkExperience, filteredShots };
}
