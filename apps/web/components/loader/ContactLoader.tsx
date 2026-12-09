import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import "./contact-loader.css";

type ContactLoaderSize = "xs" | "sm" | "md" | "lg";

interface ContactLoaderProps {
  size?: ContactLoaderSize;
  /** Announces the loader as a status. Leave it out when nearby text already says what is loading. */
  label?: string;
  className?: string;
}

export function ContactLoader({
  size = "md",
  label,
  className,
}: ContactLoaderProps) {
  const frames = Array.from({ length: size === "xs" ? 3 : 6 }, (_, i) => i);

  return (
    <span
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
      className={cn("contact-loader", "contact-loader-" + size, className)}
    >
      {frames.map((i) => (
        <i key={i} style={{ "--i": i } as CSSProperties} />
      ))}
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
