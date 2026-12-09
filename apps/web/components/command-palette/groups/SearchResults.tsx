"use client";

import { Briefcase, Camera, FileText } from "lucide-react";
import { SearchResultGroup } from "./SearchResultGroup";
import type {
  FoundProject,
  FoundShot,
  FoundWorkExperience,
} from "../searchIndex";
import type { SearchOptions } from "../textSearch";

interface SearchResultsProps {
  results: {
    projects: FoundProject[];
    shots: FoundShot[];
    workExperience: FoundWorkExperience[];
  };
  searchTerm: string;
  searchOptions: SearchOptions;
  onSelect: (command: () => unknown) => void;
  onNavigate: (path: string) => void;
}

export function SearchResults({
  results,
  onNavigate,
  ...group
}: SearchResultsProps) {
  return (
    <>
      <SearchResultGroup
        {...group}
        heading="Projects & Blogs"
        items={results.projects}
        icon={FileText}
        getKey={(project) => project.title}
        getValue={(project) => project.title}
        renderPrimary={(project) => project.title}
        renderBadge={(project) => (
          <span className="shrink-0 rounded bg-muted/50 px-1.5 py-0.5 font-sans text-xs text-muted-foreground/80">
            {project.type}
          </span>
        )}
        onItemSelect={(project) => onNavigate(project.path)}
      />
      <SearchResultGroup
        {...group}
        heading="Shots"
        items={results.shots}
        icon={Camera}
        getKey={(shot) => shot.id}
        getValue={(shot) => `${shot.title} ${shot.id}`}
        renderPrimary={(shot) => shot.title}
        renderSecondary={(shot) => (
          <span className="truncate font-sans text-xs text-muted-foreground/80">
            {[shot.place, shot.takenAt.slice(0, 10)]
              .filter(Boolean)
              .join(" / ")}
          </span>
        )}
        onItemSelect={(shot) => onNavigate(`/shots/${shot.id}`)}
      />
      <SearchResultGroup
        {...group}
        heading="Work Experience"
        items={results.workExperience}
        icon={Briefcase}
        getKey={(work) => work.id}
        getValue={(work) => `${work.title} ${work.company}`}
        renderPrimary={(work) => work.title}
        renderSecondary={(work) => (
          <span className="truncate font-sans text-xs text-muted-foreground/80">
            {work.company} / {work.date}
          </span>
        )}
        onItemSelect={() => onNavigate("/#work")}
      />
    </>
  );
}
