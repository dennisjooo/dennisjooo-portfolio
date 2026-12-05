"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ScrollToTop } from "@/components/shared/scroll/ScrollToTop";
import { SmoothScroll } from "@/components/shared/scroll/SmoothScroll";
import type { ContactLinkData } from "@/lib/types/contacts";

const RouteProgressBar = dynamic(() =>
  import("@/components/transitions/RouteProgressBar").then((m) => ({
    default: m.RouteProgressBar,
  })),
);

export function PublicShell({
  children,
  contacts,
}: {
  children: ReactNode;
  contacts: ContactLinkData[];
}) {
  return (
    <SmoothScroll>
      <ScrollToTop />
      <SiteChrome contacts={contacts}>
        <main>{children}</main>
        <RouteProgressBar />
      </SiteChrome>
    </SmoothScroll>
  );
}
