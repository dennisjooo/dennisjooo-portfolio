"use client";

import React from "react";
import { TimelineItemData } from "@/lib/types/workExperience";
import { RoleResponsibilitiesList } from "../RoleResponsibilitiesList";

interface TimelineRoleProps {
  role: TimelineItemData;
  variant?: "desktop" | "mobile";
}

export const TimelineRole: React.FC<TimelineRoleProps> = ({
  role,
  variant = "desktop",
}) => {
  return (
    <div className="relative ml-4 border-l border-foreground/10 py-4 pl-8 md:ml-0 md:border-none md:pl-0">
      <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-baseline">
        <h4 className="min-w-0 pb-1 font-serif text-3xl leading-none font-normal tracking-tight text-display md:text-4xl">
          {role.title}
        </h4>
        <span className="shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground md:text-sm">
          {role.date}
        </span>
      </div>

      <RoleResponsibilitiesList
        responsibilities={role.responsibilities}
        variant={variant}
      />
    </div>
  );
};
