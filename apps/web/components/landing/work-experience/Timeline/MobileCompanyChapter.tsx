"use client";

import React from "react";
import { CompanyGroup } from "@/lib/utils/workExperience";
import { CompanyLogo } from "@/components/shared/CompanyLogo";
import { TimelineRole } from "./TimelineRole";

interface MobileCompanyChapterProps {
  group: CompanyGroup;
}

export const MobileCompanyChapter: React.FC<MobileCompanyChapterProps> = ({
  group,
}) => {
  return (
    <article className="relative scroll-mt-28">
      <div className="relative mb-5 h-10 w-10 overflow-hidden">
        <CompanyLogo
          src={group.logo}
          alt={group.companyName}
          className="object-contain object-left"
        />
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
