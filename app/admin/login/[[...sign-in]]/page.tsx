"use client";

import { ClerkLoaded, ClerkLoading, SignIn } from "@clerk/nextjs";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

const signInCardClassName = "w-full";
const signInFooterClassName = "h-[4.5rem] w-full";
const signInSkeletonCardClassName = "min-h-[19rem] w-full";
const signInFrameClassName = "min-h-[23.5rem] w-full";

const signInAppearance = {
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorBackground: "hsl(var(--card))",
    colorInputBackground: "hsl(var(--input))",
    colorInputText: "hsl(var(--foreground))",
    colorText: "hsl(var(--foreground))",
    colorTextSecondary: "hsl(var(--muted-foreground))",
    borderRadius: "2px",
  },
  elements: {
    rootBox: "w-full [animation:none]",
    cardBox: "w-full shadow-none [animation:none]",
    card: `${signInCardClassName} bg-background border border-border rounded-sm shadow-none [animation:none]`,
    header: "hidden",
    main: "[animation:none]",
    footer: "[animation:none]",
    socialButtonsBlockButton:
      "bg-secondary hover:bg-secondary/80 border-border text-foreground font-sans transition-colors duration-200",
    socialButtonsBlockButtonText: "font-sans",
    dividerLine: "bg-border",
    dividerText: "text-muted-foreground font-sans text-xs",
    formFieldLabel: "text-foreground font-sans",
    formFieldInput:
      "bg-input border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-accent focus-visible:border-accent rounded-lg font-sans",
    formButtonPrimary:
      "bg-primary hover:bg-primary/90 text-primary-foreground font-sans font-medium transition-colors duration-200 rounded-lg",
    footerActionLink:
      "text-accent hover:text-accent/80 font-sans transition-colors",
    identityPreviewText: "text-foreground font-sans",
    identityPreviewEditButton: "text-accent hover:text-accent/80",
    formFieldInputShowPasswordButton:
      "text-muted-foreground hover:text-foreground",
    alert: "bg-destructive/10 border-destructive/20 text-destructive",
    alertText: "text-destructive font-sans",
  },
  layout: {
    socialButtonsPlacement: "bottom" as const,
    socialButtonsVariant: "blockButton" as const,
  },
};

function SignInSlot({ children }: { children?: ReactNode }) {
  return (
    <div className={`relative ${signInFrameClassName}`}>
      {children ?? (
        <div className="flex w-full flex-col" aria-hidden="true">
          <div
            className={`${signInSkeletonCardClassName} rounded-sm border border-border bg-background`}
          />
          <div className={signInFooterClassName} />
        </div>
      )}
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="absolute inset-0 bg-muted/30" />

      <div className="relative z-10 mx-auto w-full max-w-md px-4">
        <div className="mb-8 text-center">
          <h1 className="mb-2 font-serif text-3xl md:text-4xl">
            Mission Control
          </h1>
          <p className="font-sans text-sm text-muted-foreground">
            Admin access required
          </p>
        </div>

        <div className="flex justify-center">
          <ClerkLoading>
            <SignInSlot />
          </ClerkLoading>
          <ClerkLoaded>
            <SignInSlot>
              <SignIn
                appearance={signInAppearance}
                routing="path"
                path="/admin/login"
                signUpUrl="/admin/login"
                forceRedirectUrl="/admin"
              />
            </SignInSlot>
          </ClerkLoaded>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Site
          </Link>
        </div>
      </div>
    </div>
  );
}
