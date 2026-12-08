"use client";

import React, { useRef } from "react";
import { CompanyGroup } from "@/lib/utils/workExperience";
import { useScrollActiveZone } from "./useScrollActiveZone";
import { CompanyHeader } from "./CompanyHeader";
import { TimelineRole } from "./TimelineRole";

interface TimelineGroupProps {
  group: CompanyGroup;
}

export const TimelineGroup: React.FC<TimelineGroupProps> = ({ group }) => {
  const groupRef = useRef<HTMLDivElement>(null);
  const isActive = useScrollActiveZone(groupRef);

  return (
    <div ref={groupRef} className="relative w-full">
      <div className="hidden min-h-[50vh] md:grid md:grid-cols-12 md:gap-16">
        <div className="relative col-span-5">
          <div className="sticky top-32 flex flex-col items-end pb-20 will-change-transform">
            <CompanyHeader
              companyName={group.companyName}
              logo={group.logo}
              isActive={isActive}
            />
          </div>
        </div>

        <div className="col-span-7 border-l border-foreground/10 pt-8 pb-32 pl-16">
          <div className="flex flex-col space-y-20">
            {group.roles.map((role, i) => (
              <TimelineRole key={role.id} role={role} index={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
