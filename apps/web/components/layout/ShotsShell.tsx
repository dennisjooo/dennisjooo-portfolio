"use client";

import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";
import BackToTop from "@/components/shared/scroll/BackToTop";
import type { ContactLinkData } from "@/lib/types/contacts";

export function ShotsShell({
  children,
  contacts,
}: {
  children: ReactNode;
  contacts: ContactLinkData[];
}) {
  return (
    <SiteChrome contacts={contacts}>
      <div aria-hidden className="h-(--site-header-h)" />
      <main className="min-h-[calc(100dvh-var(--site-header-h))]">
        {children}
      </main>
      <BackToTop />
    </SiteChrome>
  );
}
