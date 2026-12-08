import type { ReactNode } from "react";
import { CopyButton } from "@/components/shared/CopyButton";

export function BlockFrame({
  label,
  copyText,
  copyTitle,
  children,
}: {
  label: string;
  copyText: string;
  copyTitle: string;
  children: ReactNode;
}) {
  return (
    <div className="not-prose my-6">
      <div className="overflow-hidden bg-card">
        <div className="flex items-center justify-between bg-muted/40 px-4 py-2">
          <span className="font-mono text-xs text-muted-foreground">
            {label}
          </span>
          <CopyButton text={copyText} title={copyTitle} />
        </div>
        {children}
      </div>
    </div>
  );
}
