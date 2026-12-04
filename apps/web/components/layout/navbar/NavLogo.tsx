"use client";

import { useRef, useState } from "react";
import { Crown } from "lucide-react";
import { NAV_LOGO_SECRET_ID } from "@/lib/easter-eggs/constants";
import { markSecretFound, useFoundSecretIds } from "@/lib/easter-eggs/unlock";
import { siteToast } from "@/lib/ui/siteToast";
import { SITE_MARK } from "@/lib/constants/site";

interface NavLogoProps {
  onNavigate: (sectionId: string) => void;
}

const TRIPLE_CLICK_WINDOW_MS = 500;

export const NavLogo = ({ onNavigate }: NavLogoProps) => {
  const hasCrown = useFoundSecretIds().includes(NAV_LOGO_SECRET_ID);
  const [animateCrown, setAnimateCrown] = useState(false);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const unlockCrown = () => {
    if (!hasCrown) {
      markSecretFound(NAV_LOGO_SECRET_ID);
      siteToast.playful("All hail.", { label: "Crowned" });
    }
    setAnimateCrown(true);
  };

  const handleClick = () => {
    clickCountRef.current += 1;
    clearTimeout(clickTimerRef.current);

    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      unlockCrown();
      return;
    }

    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current === 1) {
        onNavigate("home");
      }
      clickCountRef.current = 0;
    }, TRIPLE_CLICK_WINDOW_MS);
  };

  return (
    <button
      onClick={handleClick}
      aria-label="Navigate to home"
      className="grid size-11 shrink-0 place-items-center"
    >
      <span className="relative grid h-8 w-8 place-items-center">
        {hasCrown ? (
          <span
            className="pointer-events-none absolute inset-x-0 -top-2.5 flex justify-center"
            aria-hidden
          >
            <Crown
              className={`h-3.5 w-5 text-accent ${
                animateCrown ? "animate-fade-in-down" : ""
              }`}
            />
          </span>
        ) : null}
        <span className="grid h-8 w-8 place-items-center rounded-full bg-foreground">
          <span className="-translate-y-px font-serif text-xs leading-none tracking-tight text-background">
            {SITE_MARK}
          </span>
        </span>
      </span>
    </button>
  );
};
