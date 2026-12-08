import { EmptyState } from "@/components/shared/list/EmptyState";
import { SectionHeader } from "@/components/shared/layout/SectionHeader";
import { SectionShell } from "@/components/shared/layout/SectionShell";
import type { TimelineItemData } from "@/lib/types/workExperience";
import { DesktopTimeline } from "./Timeline/DesktopTimeline";
import { MobileTimeline } from "./Timeline/MobileTimeline";

export default function WorkExperience({
  workExperience,
}: {
  workExperience: TimelineItemData[];
}) {
  return (
    <SectionShell id="work">
      <SectionHeader
        number="03."
        title="Work Experience"
        className="mb-10 md:mb-12"
      />

      {workExperience.length > 0 ? (
        <>
          <DesktopTimeline items={workExperience} />
          <MobileTimeline items={workExperience} />
        </>
      ) : (
        <EmptyState message="No roles listed yet. Published experience appears here." />
      )}
    </SectionShell>
  );
}
