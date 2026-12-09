import type { Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./styles/animations.css";
import { Providers } from "./providers";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { fontClassNames } from "./fonts";
import { PAPER, PAPER_DARK } from "@/lib/constants/palette";
import { SITE_MARK } from "@/lib/constants/site";
import { rootMetadata } from "./rootMetadata";
import {
  SSR_CRITICAL_CSS,
  SSR_SCROLL_LOCK_SCRIPT,
  SSR_THEME_SCRIPT,
} from "./ssrLoaderAssets";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: PAPER },
    { media: "(prefers-color-scheme: dark)", color: PAPER_DARK },
  ],
};

export const metadata = rootMetadata;

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={fontClassNames} suppressHydrationWarning>
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: SSR_CRITICAL_CSS,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: SSR_THEME_SCRIPT,
          }}
        />
        <link
          rel="preconnect"
          href="https://cdn.simpleicons.org"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://cdn.simpleicons.org" />
      </head>
      <body className="bg-background text-foreground" suppressHydrationWarning>
        <div id="__ssr_cover" aria-hidden="true" suppressHydrationWarning>
          <div id="__ssr_loader">
            <div className="ssr-mark">{SITE_MARK}</div>
          </div>
        </div>
        <script
          dangerouslySetInnerHTML={{
            __html: SSR_SCROLL_LOCK_SCRIPT,
          }}
        />
        <Providers>{children}</Providers>
        {process.env.VERCEL === "1" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
