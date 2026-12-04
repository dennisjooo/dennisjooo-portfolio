"use client";

import { Camera } from "lucide-react";
import { SearchResultGroup } from "./SearchResultGroup";
import type { FoundShot } from "../searchIndex";
import type { SearchOptions } from "../textSearch";

interface ShotsGroupProps {
  shots: FoundShot[];
  searchTerm: string;
  searchOptions: SearchOptions;
  onSelect: (command: () => unknown) => void;
  onNavigate: (path: string) => void;
}

export function ShotsGroup({
  shots,
  searchTerm,
  searchOptions,
  onSelect,
  onNavigate,
}: ShotsGroupProps) {
  return (
    <SearchResultGroup
      heading="Shots"
      items={shots}
      searchTerm={searchTerm}
      searchOptions={searchOptions}
      icon={Camera}
      getKey={(shot) => shot.id}
      getValue={(shot) => `${shot.title} ${shot.id}`}
      renderPrimary={(shot) => shot.title}
      renderSecondary={(shot) => (
        <span className="truncate font-sans text-xs text-muted-foreground/80">
          {[shot.place, shot.takenAt.slice(0, 10)].filter(Boolean).join(" / ")}
        </span>
      )}
      getContext={(shot) => shot.context}
      onSelect={onSelect}
      onItemSelect={(shot) => onNavigate(`/shots/${shot.id}`)}
    />
  );
}
