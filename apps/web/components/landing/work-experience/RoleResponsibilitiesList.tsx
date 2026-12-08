"use client";

import { useState } from "react";
import { AccordionPanel } from "@/components/shared/layout/AccordionPanel";
import { useAccordionAnchor } from "@/components/shared/layout/useAccordionAnchor";
import { cn } from "@/lib/utils";

const variantStyles = {
  desktop: {
    initialCount: 3,
    list: "space-y-3",
    item: "flex items-start text-lg md:text-xl font-light text-muted-foreground leading-relaxed",
    bullet:
      "mr-4 mt-[0.7em] w-1.5 h-1.5 rounded-full bg-foreground/40 shrink-0",
    button:
      "group flex items-center gap-2 text-sm font-mono  text-muted-foreground hover:text-foreground transition-colors py-3 -mb-3",
    expandLabel: { more: "Read More", less: "Read Less" },
  },
  mobile: {
    initialCount: 2,
    list: "space-y-2",
    item: "flex items-start text-base font-light text-muted-foreground leading-relaxed",
    bullet: "mr-3 mt-2 w-1 h-1 rounded-full bg-foreground/40 shrink-0",
    button:
      "flex items-center gap-2 text-xs font-mono  text-muted-foreground hover:text-foreground transition-colors py-3.5 -mt-2.5 -mb-3.5",
    expandLabel: { more: "Show More", less: "Show Less" },
  },
} as const;

export function RoleResponsibilitiesList({
  responsibilities,
  variant,
}: {
  responsibilities: string[];
  variant: keyof typeof variantStyles;
}) {
  const styles = variantStyles[variant];
  const [isExpanded, setIsExpanded] = useState(false);
  const keepAnchor = useAccordionAnchor();
  const shown = responsibilities.slice(0, styles.initialCount);
  const hidden = responsibilities.slice(styles.initialCount);
  const hasMore = hidden.length > 0;

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    keepAnchor(event.currentTarget, () => setIsExpanded((open) => !open));
  };

  const renderList = (items: string[]) => (
    <ul className={styles.list}>
      {items.map((item, index) => (
        <li key={index} className={styles.item}>
          <span className={styles.bullet} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {renderList(shown)}

      {hasMore && (
        <AccordionPanel open={isExpanded} innerClassName="pt-2">
          {renderList(hidden)}
        </AccordionPanel>
      )}

      {hasMore && (
        <button type="button" onClick={handleToggle} className={styles.button}>
          <span>
            {isExpanded ? styles.expandLabel.less : styles.expandLabel.more}
          </span>
          <span
            className={cn(
              "transform transition-transform motion-reduce:transition-none",
              variant === "mobile" ? "duration-150" : "duration-300",
              isExpanded ? "rotate-180" : "rotate-0",
            )}
          >
            ↓
          </span>
        </button>
      )}
    </>
  );
}
