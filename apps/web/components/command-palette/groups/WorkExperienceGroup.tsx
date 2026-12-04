"use client";

import { Briefcase } from "lucide-react";
import { SearchResultGroup } from "./SearchResultGroup";
import type { FoundWorkExperience } from "../searchIndex";
import type { SearchOptions } from "../textSearch";

interface WorkExperienceGroupProps {
  workExperience: FoundWorkExperience[];
  searchTerm: string;
  searchOptions: SearchOptions;
  onSelect: (command: () => unknown) => void;
  onNavigate: (path: string) => void;
}

export function WorkExperienceGroup({
  workExperience,
  searchTerm,
  searchOptions,
  onSelect,
  onNavigate,
}: WorkExperienceGroupProps) {
  return (
    <SearchResultGroup
      heading="Work Experience"
      items={workExperience}
      searchTerm={searchTerm}
      searchOptions={searchOptions}
      icon={Briefcase}
      getKey={(work) => work.id}
      getValue={(work) => `${work.title} ${work.company}`}
      renderPrimary={(work) => work.title}
      renderSecondary={(work) => (
        <span className="truncate font-sans text-xs text-muted-foreground/80">
          {work.company} / {work.date}
        </span>
      )}
      getContext={(work) => work.context}
      onSelect={onSelect}
      onItemSelect={() => onNavigate("/#work")}
    />
  );
}
