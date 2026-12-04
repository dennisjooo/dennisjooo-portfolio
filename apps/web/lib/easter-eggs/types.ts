import type { LucideIcon } from "lucide-react";

export type SecretAction =
  | { type: "openUrl"; url: string; toastMessage?: string }
  | { type: "navigate"; path: string }
  | { type: "toast"; message: string }
  | { type: "copy"; text: string; toastMessage?: string };

export interface SecretDefinition {
  id: string;
  triggers: string[];
  label: string;
  hint: string;
  searchValue: string;
  icon: LucideIcon;
  action: SecretAction;
}
