import { useMemo, useSyncExternalStore } from "react";
import {
  EASTER_EGG_STORAGE_KEY,
  EASTER_EGG_FOUND_EVENT,
  EASTER_EGG_COMPLETE_EVENT,
  EASTER_EGG_RESET_EVENT,
  HIDDEN_SECRETS,
} from "./constants";
import { PALETTE_SECRETS } from "./secrets";

export const ALL_SECRETS = [...PALETTE_SECRETS, ...HIDDEN_SECRETS];

function readRaw(): string {
  try {
    return localStorage.getItem(EASTER_EGG_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseIds(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function writeFoundIds(ids: string[]): void {
  localStorage.setItem(EASTER_EGG_STORAGE_KEY, JSON.stringify(ids));
}

export function getFoundSecretIds(): string[] {
  return parseIds(readRaw());
}

function subscribe(onChange: () => void) {
  window.addEventListener(EASTER_EGG_FOUND_EVENT, onChange);
  window.addEventListener(EASTER_EGG_RESET_EVENT, onChange);
  return () => {
    window.removeEventListener(EASTER_EGG_FOUND_EVENT, onChange);
    window.removeEventListener(EASTER_EGG_RESET_EVENT, onChange);
  };
}

export function useFoundSecretIds(): string[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  return useMemo(() => parseIds(raw), [raw]);
}

export function resetFoundSecrets(): void {
  writeFoundIds([]);
  window.dispatchEvent(new CustomEvent(EASTER_EGG_RESET_EVENT));
}

export function markSecretFound(id: string): void {
  const found = getFoundSecretIds();
  if (found.includes(id)) return;

  const updated = [...found, id];
  writeFoundIds(updated);
  window.dispatchEvent(new CustomEvent(EASTER_EGG_FOUND_EVENT, { detail: id }));

  if (updated.length === ALL_SECRETS.length) {
    window.dispatchEvent(new CustomEvent(EASTER_EGG_COMPLETE_EVENT));
  }
}
