"use client";

import { Sun, Moon, Laptop } from "lucide-react";
import { useTheme } from "next-themes";
import { CommandItemLabel } from "../CommandItemLabel";
import { CommandGroup, CommandItem } from "@/components/ui/command";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Laptop },
];

interface ThemeGroupProps {
  onSelect: (command: () => unknown) => void;
}

export function ThemeGroup({ onSelect }: ThemeGroupProps) {
  const { setTheme, theme } = useTheme();

  return (
    <CommandGroup heading="Theme">
      {THEMES.map(({ value, label, icon: Icon }) => (
        <CommandItem
          key={value}
          onSelect={() => onSelect(() => setTheme(value))}
        >
          <Icon className="h-4 w-4" />
          <CommandItemLabel>{label}</CommandItemLabel>
          {theme === value && (
            <span className="ml-auto font-sans text-xs text-accent">
              Active
            </span>
          )}
        </CommandItem>
      ))}
    </CommandGroup>
  );
}
