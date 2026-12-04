"use client";

import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navButtonClassName } from "./navButtonClassName";

interface BurgerButtonProps {
  isMenuOpen: boolean;
  onToggle: (isOpen: boolean) => void;
}

export const BurgerButton = ({ isMenuOpen, onToggle }: BurgerButtonProps) => {
  const Icon = isMenuOpen ? X : Menu;

  return (
    <button
      type="button"
      className={cn(navButtonClassName, "md:hidden")}
      onClick={() => onToggle(!isMenuOpen)}
      aria-label={isMenuOpen ? "Close menu" : "Open menu"}
      aria-expanded={isMenuOpen}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
};
