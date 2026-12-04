"use client";

import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import { NavLogo } from "./NavLogo";
import { BurgerButton } from "./BurgerButton";
import { CommandMenuTrigger } from "./CommandMenuTrigger";
import { MobileMenu } from "./MobileMenu";
import { GallerySortSelect } from "@/components/shots/gallery-sort-select";
import { ThemeToggle } from "@/components/theme";
import { useReducedMotion } from "@/components/motion";
import { navItems } from "@/lib/content/navbarContent";
import { useHeroSectionState } from "@/lib/hooks/nav/useHeroSectionState";
import { useSectionNavigation } from "@/lib/hooks/nav/useSectionNavigation";
import { useMounted } from "@/lib/hooks/ui/useMounted";

export default function NavbarClient() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const isClientReady = useMounted();
  const prefersReducedMotion = useReducedMotion();
  const { scrolled, isNavbarVisible } = useHeroSectionState(
    isClientReady,
    pathname,
    {
      isMenuOpen,
      prefersReducedMotion: prefersReducedMotion ?? false,
    },
  );

  const handleNavigation = useSectionNavigation({
    isClientReady,
    pathname,
    closeMenu: () => setIsMenuOpen(false),
  });

  const visibilityClass = isNavbarVisible
    ? "translate-y-0 opacity-100"
    : "-translate-y-[calc(100%+1.25rem)] opacity-0 pointer-events-none";

  return (
    <nav
      aria-label="Site"
      inert={!isNavbarVisible}
      className={`fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-2xl px-2.5 pt-[max(0.75rem,env(safe-area-inset-top))] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none sm:px-3 ${visibilityClass}`}
    >
      <div className="relative flex flex-col border bg-card/85 shadow-xs backdrop-blur-md">
        <div className="flex h-11 items-center gap-2 pr-1.5 pl-2">
          <NavLogo onNavigate={handleNavigation} />
          <div className="ml-auto flex items-center gap-1">
            {pathname === "/shots" && (
              <Suspense>
                <GallerySortSelect />
              </Suspense>
            )}
            <CommandMenuTrigger />
            <ThemeToggle className="hidden md:flex" scrolled={scrolled} />
            <BurgerButton
              isMenuOpen={isMenuOpen}
              onToggle={(nextIsMenuOpen) => setIsMenuOpen(nextIsMenuOpen)}
            />
          </div>
        </div>
        <MobileMenu
          navItems={navItems}
          isMenuOpen={isMenuOpen}
          onNavigate={handleNavigation}
          onToggle={(nextIsMenuOpen) => setIsMenuOpen(nextIsMenuOpen)}
        />
      </div>
    </nav>
  );
}
