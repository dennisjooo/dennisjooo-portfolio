"use client";

import { useEffect } from "react";
import {
  logConsoleEasterEggs,
  logSecretProgress,
} from "@/lib/easter-eggs/consoleHints";
import {
  EASTER_EGG_COMPLETE_EVENT,
  EASTER_EGG_FOUND_EVENT,
} from "@/lib/easter-eggs/constants";
import { ALL_SECRETS } from "@/lib/easter-eggs/unlock";
import { siteToast } from "@/lib/ui/siteToast";

export function EasterEggs() {
  useEffect(() => {
    logConsoleEasterEggs();

    const onAllFound = () =>
      siteToast.playful(
        `You found all ${ALL_SECRETS.length} secrets. Absolute legend.`,
        { label: "Complete", duration: 5000 },
      );

    window.addEventListener(EASTER_EGG_FOUND_EVENT, logSecretProgress);
    window.addEventListener(EASTER_EGG_COMPLETE_EVENT, onAllFound);
    return () => {
      window.removeEventListener(EASTER_EGG_FOUND_EVENT, logSecretProgress);
      window.removeEventListener(EASTER_EGG_COMPLETE_EVENT, onAllFound);
    };
  }, []);

  return null;
}
