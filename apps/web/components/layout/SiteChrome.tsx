"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import NavbarClient from "@/components/layout/navbar/NavbarClient";
import { MotionProvider } from "@/components/motion/MotionProvider";
import type { ContactLinkData } from "@/lib/types/contacts";

const CommandPalette = dynamic(() =>
  import("@/components/command-palette/CommandPalette").then((m) => ({
    default: m.CommandPalette,
  })),
);
const Footer = dynamic(() => import("@/components/layout/Footer"));
const EasterEggs = dynamic(() =>
  import("@/components/fun/EasterEggs").then((m) => ({
    default: m.EasterEggs,
  })),
);

/** What every public surface carries, whatever its page layout. */
export function SiteChrome({
  children,
  contacts,
}: {
  children: ReactNode;
  contacts: ContactLinkData[];
}) {
  return (
    <MotionProvider>
      <NavbarClient />
      <CommandPalette contacts={contacts} />
      <EasterEggs />
      {children}
      <Footer />
    </MotionProvider>
  );
}
