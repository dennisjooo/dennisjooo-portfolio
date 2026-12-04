"use client";

import { ThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { ReactNode } from "react";
import { SiteToaster } from "@/components/shared/feedback/SiteToaster";
import { LoadingProvider } from "@/components/loader/LoadingProvider";
import { TRPCReactProvider } from "@/lib/trpc/client";

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      // SSR_THEME_SCRIPT already sets the theme before paint; a second
      // executable script would be blocked by the nonce CSP.
      scriptProps={{ type: "application/json" }}
    >
      <NuqsAdapter>
        <TRPCReactProvider>
          <LoadingProvider>{children}</LoadingProvider>
          <SiteToaster />
        </TRPCReactProvider>
      </NuqsAdapter>
    </ThemeProvider>
  );
}
