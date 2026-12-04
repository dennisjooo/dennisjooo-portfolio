"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { EASTER_EGG_FOUND_EVENT } from "@/lib/easter-eggs/constants";
import { matchSecrets } from "@/lib/easter-eggs/secrets";
import { useCopyToClipboard } from "@/components/shared/useCopyToClipboard";
import { useTRPC } from "@/lib/trpc/client";
import { goToSection } from "@/lib/utils/scrollHelpers";
import { OPEN_COMMAND_PALETTE_EVENT } from "./openCommandPalette";
import {
  indexProjects,
  indexShots,
  indexWorkExperience,
  searchIn,
} from "./searchIndex";

export type SearchScope = "all" | "projects" | "work" | "shots";

function usePaletteOpen() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    const onRequest = () => setOpen(true);

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onRequest);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onRequest);
    };
  }, []);

  return [open, setOpen] as const;
}

function useSearchIndex(open: boolean) {
  const trpc = useTRPC();
  const { data } = useQuery({
    ...trpc.searchIndex.get.queryOptions(),
    enabled: open,
  });

  const projects = React.useMemo(
    () => indexProjects(data?.projects ?? []),
    [data?.projects],
  );
  const workExperience = React.useMemo(
    () => indexWorkExperience(data?.workExperience ?? []),
    [data?.workExperience],
  );
  const shots = React.useMemo(
    () => indexShots(data?.shots ?? []),
    [data?.shots],
  );

  return { projects, workExperience, shots };
}

export function useCommandPalette() {
  const [open, setOpen] = usePaletteOpen();
  const [search, setSearch] = React.useState("");
  const [exactMatch, setExactMatch] = React.useState(false);
  const [caseSensitive, setCaseSensitive] = React.useState(false);
  const [searchScope, setSearchScope] = React.useState<SearchScope>("all");
  const [pendingSecretsFocus, setPendingSecretsFocus] = React.useState(false);
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { copied, copyToClipboard } = useCopyToClipboard();
  const index = useSearchIndex(open);

  const results = React.useMemo(() => {
    const options = { caseSensitive, exactMatch };
    const termFor = (scope: SearchScope) =>
      searchScope === "all" || searchScope === scope ? search.trim() : "";
    return {
      projects: searchIn(index.projects, termFor("projects"), options),
      workExperience: searchIn(index.workExperience, termFor("work"), options),
      shots: searchIn(index.shots, termFor("shots"), options),
    };
  }, [
    caseSensitive,
    exactMatch,
    index.projects,
    index.shots,
    index.workExperience,
    search,
    searchScope,
  ]);

  const matchedSecrets = React.useMemo(() => matchSecrets(search), [search]);

  /** Closes first, then runs once the dialog has let go of focus and scroll. */
  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false);
      requestAnimationFrame(() => requestAnimationFrame(() => command()));
    },
    [setOpen],
  );

  const showSecretProgress = React.useCallback(() => {
    setSearch("");
    setPendingSecretsFocus(true);
  }, []);

  React.useEffect(() => {
    window.addEventListener(EASTER_EGG_FOUND_EVENT, showSecretProgress);
    return () =>
      window.removeEventListener(EASTER_EGG_FOUND_EVENT, showSecretProgress);
  }, [showSecretProgress]);

  const runSecretCommand = (command: () => unknown, closePalette = false) => {
    showSecretProgress();
    if (closePalette) setOpen(false);
    command();
  };

  const navigate = (path: string) => {
    if (path.startsWith("/#")) goToSection(path.slice(2), pathname, router);
    else router.push(path);
  };

  const copyUrl = () => {
    void copyToClipboard(window.location.href);
    runCommand(() => {});
  };

  return {
    open,
    setOpen,
    search,
    setSearch,
    exactMatch,
    setExactMatch,
    caseSensitive,
    setCaseSensitive,
    searchScope,
    setSearchScope,
    results,
    matchedSecrets,
    copied,
    copyUrl,
    navigate,
    runCommand,
    runSecretCommand,
    pendingSecretsFocus,
    clearPendingSecretsFocus: React.useCallback(
      () => setPendingSecretsFocus(false),
      [],
    ),
  };
}
