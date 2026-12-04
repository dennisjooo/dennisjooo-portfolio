"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import NavbarClient from "@/components/layout/navbar/NavbarClient";
import { MotionProvider } from "@/components/motion/MotionProvider";
import BackToTop from "@/components/shared/scroll/BackToTop";
import type { ContactLinkData } from "@/lib/types/contacts";

const CommandPalette = dynamic(() =>
  import("@/components/command-palette/CommandPalette").then((m) => ({
    default: m.CommandPalette,
  })),
);
const Footer = dynamic(() => import("@/components/layout/Footer"));

export function ShotsShell({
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
      <div aria-hidden className="h-(--site-header-h)" />
      <div className="flex min-h-[calc(100dvh-var(--site-header-h))] flex-col">
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <BackToTop />
    </MotionProvider>
  );
}
