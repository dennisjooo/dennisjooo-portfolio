import React from "react";
import { ProfileImage } from "./ProfileImage";
import { ProfileMetadata } from "./ProfileMetadata";
import { ContentSection } from "@/lib/content/aboutContent";

interface MobileViewProps {
  contentSections: ContentSection[];
  profileImageUrl?: string;
}

export const MobileView: React.FC<MobileViewProps> = ({
  contentSections,
  profileImageUrl,
}) => {
  const panelCount = contentSections.length + 1;
  const panelWidth = `${100 / panelCount}%`;

  return (
    <div className="h-full w-full touch-pan-y overflow-hidden md:hidden">
      <div
        className="mobile-scroll-container flex h-full transform-gpu flex-nowrap backface-hidden"
        style={{ width: `${panelCount * 100}%` }}
      >
        <div
          className="flex h-full shrink-0 flex-col items-center justify-center gap-6 px-8"
          style={{ width: panelWidth }}
        >
          <span className="font-mono text-xs text-muted-foreground">
            Scroll for the next slide
          </span>
          <ProfileImage imageUrl={profileImageUrl} />
          <ProfileMetadata nameClassName="text-4xl" />
        </div>

        {contentSections.map((section) => (
          <div
            key={section.id}
            className="flex h-full shrink-0 flex-col justify-center space-y-[clamp(0.75rem,2.5svh,1.5rem)] px-6"
            style={{ width: panelWidth }}
          >
            <h3 className="font-serif text-[length:clamp(2rem,7svh,3rem)] leading-none font-semibold tracking-tight text-display">
              {section.title}
            </h3>
            <div className="h-px w-full bg-border" />
            <div className="space-y-4 text-[length:clamp(0.875rem,2.3svh,1.125rem)] leading-normal text-muted-foreground">
              {section.body.split(/\n+/).map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
