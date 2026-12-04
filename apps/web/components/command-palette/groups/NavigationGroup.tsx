"use client";

import { CommandItemLabel } from "../CommandItemLabel";
import {
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import { navItems } from "@/lib/content/navbarContent";

interface NavigationGroupProps {
  onSelect: (command: () => unknown) => void;
  onNavigate: (path: string) => void;
}

export function NavigationGroup({
  onSelect,
  onNavigate,
}: NavigationGroupProps) {
  return (
    <>
      <CommandGroup heading="Navigation">
        {navItems.map((item) => {
          const path = item.href ?? `/#${item.id}`;
          return (
            <CommandItem
              key={item.id}
              keywords={[path, item.label]}
              value={item.label}
              onSelect={() => onSelect(() => onNavigate(path))}
            >
              <item.icon className="h-4 w-4" />
              <CommandItemLabel>{item.label}</CommandItemLabel>
              {item.href && (
                <span className="ml-auto font-sans text-xs text-muted-foreground/80">
                  {item.href}
                </span>
              )}
            </CommandItem>
          );
        })}
      </CommandGroup>
      <CommandSeparator />
    </>
  );
}
