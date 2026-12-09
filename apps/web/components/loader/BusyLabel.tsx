import type { ReactNode } from "react";
import { ContactLoader } from "./ContactLoader";

interface BusyLabelProps {
  busy: boolean;
  children: ReactNode;
}

export function BusyLabel({ busy, children }: BusyLabelProps) {
  return (
    <span className="inline-flex items-center justify-center gap-2">
      {busy ? <ContactLoader size="xs" /> : null}
      {children}
    </span>
  );
}
