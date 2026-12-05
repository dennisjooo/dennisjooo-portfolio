"use client";

import { useEffect } from "react";
import { CommandDialog, CommandInput } from "@/components/ui/command";
import { pauseScroll } from "@/lib/motion/lenis";
import { useCommandPalette } from "./useCommandPalette";
import { shouldShowEasterEggProgress } from "@/lib/easter-eggs/secrets";
import type { ContactLinkData } from "@/lib/types/contacts";
import { SearchOptionsBar } from "./groups/SearchOptionsBar";
import { CommandPaletteList } from "./CommandPaletteList";

interface CommandPaletteProps {
  contacts: ContactLinkData[];
}

export function CommandPalette({ contacts }: CommandPaletteProps) {
  const palette = useCommandPalette();
  const { open, search, matchedSecrets } = palette;

  useEffect(() => {
    if (open) return pauseScroll();
  }, [open]);

  const showEasterEggProgress = shouldShowEasterEggProgress(
    search,
    matchedSecrets.length,
  );

  return (
    <CommandDialog open={open} onOpenChange={palette.setOpen}>
      <CommandInput
        placeholder="Search commands, projects, shots, or work..."
        value={search}
        onValueChange={palette.setSearch}
        autoFocus
      />

      <SearchOptionsBar
        show={Boolean(search.trim())}
        exactMatch={palette.exactMatch}
        onToggleExactMatch={() => palette.setExactMatch(!palette.exactMatch)}
        caseSensitive={palette.caseSensitive}
        onToggleCaseSensitive={() =>
          palette.setCaseSensitive(!palette.caseSensitive)
        }
        searchScope={palette.searchScope}
        onChangeScope={palette.setSearchScope}
      />

      <CommandPaletteList
        open={open}
        search={search}
        copied={palette.copied}
        exactMatch={palette.exactMatch}
        caseSensitive={palette.caseSensitive}
        results={palette.results}
        matchedSecrets={matchedSecrets}
        showEasterEggProgress={showEasterEggProgress}
        pendingSecretsFocus={palette.pendingSecretsFocus}
        clearPendingSecretsFocus={palette.clearPendingSecretsFocus}
        contacts={contacts}
        onCopyUrl={palette.copyUrl}
        onSelect={palette.runCommand}
        onSecretSelect={palette.runSecretCommand}
        onNavigate={palette.navigate}
      />
    </CommandDialog>
  );
}
