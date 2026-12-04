import type { ReactNode } from "react";
import { sectionInnerClasses } from "@/components/shared/layout/SectionShell";
import { cn } from "@/lib/utils";

export function BlogsPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section
        id="projects-and-certifications"
        className="flex flex-col py-8 md:py-12"
      >
        <div className={cn(sectionInnerClasses, "pt-24 md:pt-20")}>
          {children}
        </div>
      </section>
    </div>
  );
}
