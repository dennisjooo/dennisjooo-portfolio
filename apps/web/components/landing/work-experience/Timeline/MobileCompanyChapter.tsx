"use client";

import React from "react";
import { CompanyGroup } from "@/lib/utils/workExperience";
import { CompanyLogo } from "@/components/shared/CompanyLogo";
import { TimelineRole } from "./TimelineRole";

interface MobileCompanyChapterProps {
  group: CompanyGroup;
  index: number;
}

export const MobileCompanyChapter: React.FC<MobileCompanyChapterProps> = ({
  group,
  index,
}) => {
  return (
    <article className="relative scroll-mt-28">
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="font-mono text-sm text-muted-foreground">
          {String(index + 1).padStart(2, "0")}.
        </span>

        <div className="relative h-10 w-10 shrink-0 overflow-hidden">
          <CompanyLogo
            src={group.logo}
            alt={group.companyName}
            className="object-contain object-right"
          />
        </div>
      </div>

      <h3 className="font-serif text-4xl leading-tight tracking-tight text-display">
        {group.companyName}
      </h3>

      <div className="mt-8 flex flex-col space-y-2">
        {group.roles.map((role, roleIndex) => (
          <TimelineRole
            key={role.id}
            role={role}
            index={roleIndex}
            variant="mobile"
          />
        ))}
      </div>
    </article>
  );
};
