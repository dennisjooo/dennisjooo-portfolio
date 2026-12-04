import type { TimelineItemData } from "@/lib/types/workExperience";
import { EmptyState } from "@/components/shared/list/EmptyState";
import { SectionHeader } from "@/components/shared/layout/SectionHeader";
import { SectionShell } from "@/components/shared/layout/SectionShell";
import { DesktopTimeline } from "./Timeline/DesktopTimeline";
import { MobileTimeline } from "./Timeline/MobileTimeline";

export type { TimelineItemData };

const defaultWorkExperienceData: TimelineItemData[] = [];

interface WorkExperienceProps {
  workExperience?: TimelineItemData[];
}

export default function WorkExperience({
  workExperience,
}: WorkExperienceProps) {
  const items = workExperience ?? defaultWorkExperienceData;

  return (
    <SectionShell id="work">
      <SectionHeader number="03." title="Work Experience" className="mb-16" />

      {items.length > 0 ? (
        <>
          <DesktopTimeline items={items} />
          <MobileTimeline items={items} />
        </>
      ) : (
        <EmptyState message="No roles listed yet. Published experience appears here." />
      )}
    </SectionShell>
  );
}
