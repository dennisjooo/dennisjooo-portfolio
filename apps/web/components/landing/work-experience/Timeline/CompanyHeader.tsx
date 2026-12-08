"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { CompanyLogo } from "@/components/shared/CompanyLogo";

interface CompanyHeaderProps {
  companyName: string;
  logo: string;
  isActive?: boolean;
}

export const CompanyHeader: React.FC<CompanyHeaderProps> = ({
  companyName,
  logo,
  isActive = false,
}) => {
  return (
    <div className="flex w-full flex-col gap-4 md:items-end md:gap-5">
      <div
        className={cn(
          "relative h-12 w-12 shrink-0 overflow-hidden transition-[opacity,filter] duration-300 md:h-14 md:w-14",
          isActive
            ? "opacity-100 grayscale-0"
            : "opacity-100 grayscale-0 md:scale-100 md:opacity-40 md:grayscale",
        )}
      >
        <CompanyLogo
          src={logo}
          alt={companyName}
          className="object-contain object-left md:object-right"
        />
      </div>

      <h3 className="font-serif text-4xl leading-[0.9] tracking-tight text-foreground md:text-right md:text-5xl lg:text-6xl">
        {companyName}
      </h3>
    </div>
  );
};
