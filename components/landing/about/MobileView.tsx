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
        className="mobile-scroll-container backface-hidden flex h-full transform-gpu flex-nowrap"
        style={{ width: `${panelCount * 100}%` }}
      >
        <div
          className="flex h-full shrink-0 flex-col items-center justify-center gap-6 px-8"
          style={{ width: panelWidth }}
        >
          <span className="font-mono text-xs text-muted-foreground">
            Swipe for the next slide
          </span>
          <ProfileImage imageUrl={profileImageUrl} />
          <ProfileMetadata nameClassName="text-4xl" />
        </div>

        {contentSections.map((section) => (
          <div
            key={section.id}
            className="flex h-full shrink-0 flex-col justify-center space-y-6 px-8"
            style={{ width: panelWidth }}
          >
            <h2 className="text-display pb-2 font-serif text-5xl font-semibold leading-none tracking-tight">
              {section.title}
            </h2>
            <div className="h-px w-full bg-border" />
            <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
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
