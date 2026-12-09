"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { NavLogo } from "./NavLogo";
import { BurgerButton } from "./BurgerButton";
import { CommandMenuTrigger } from "./CommandMenuTrigger";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useReducedMotion } from "@/components/motion";
import { navItems } from "@/lib/content/navbarContent";
import { goToSection } from "@/lib/utils/scrollHelpers";
import { useNavbarScrollState } from "./useNavbarScrollState";

export default function NavbarClient() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const isNavbarVisible = useNavbarScrollState({
    pathname,
    isMenuOpen,
    prefersReducedMotion: prefersReducedMotion ?? false,
  });

  useEffect(() => {
    if (pathname !== "/") router.prefetch("/");
  }, [pathname, router]);

  const handleNavigation = (sectionId: string) => {
    goToSection(sectionId, pathname, router);
    setIsMenuOpen(false);
  };

  const visibilityClass = isNavbarVisible
    ? "translate-y-0 opacity-100"
    : "-translate-y-[calc(100%+1.25rem)] opacity-0 pointer-events-none";

  return (
    <nav
      aria-label="Site"
      inert={!isNavbarVisible}
      className={`fixed inset-x-0 top-0 z-50 mx-auto w-full max-w-md px-2.5 pt-[max(0.75rem,env(safe-area-inset-top))] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none sm:px-3 ${visibilityClass}`}
    >
      <div className="relative flex flex-col border bg-card/85 backdrop-blur-md">
        <div className="flex h-11 items-center gap-2 pr-1.5 pl-2">
          <NavLogo onNavigate={handleNavigation} />
          <div className="ml-auto flex items-center gap-1">
            <CommandMenuTrigger />
            <ThemeToggle className="hidden md:flex" />
            <BurgerButton isMenuOpen={isMenuOpen} onToggle={setIsMenuOpen} />
          </div>
        </div>
        <MobileMenu
          navItems={navItems}
          isMenuOpen={isMenuOpen}
          onNavigate={handleNavigation}
          onToggle={setIsMenuOpen}
        />
      </div>
    </nav>
  );
}
