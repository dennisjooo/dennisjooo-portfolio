"use client";

import {
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command";
import { useEasterEggProgress } from "@/lib/hooks/domain/useEasterEggProgress";
import { resetFoundSecrets } from "@/lib/easter-eggs/unlock";
import { siteToast } from "@/lib/ui/siteToast";

interface EasterEggProgressGroupProps {
  open: boolean;
}

export function EasterEggProgressGroup({ open }: EasterEggProgressGroupProps) {
  const { found, total, hint } = useEasterEggProgress(open);
  const progress = total > 0 ? (found / total) * 100 : 0;
  const isComplete = found >= total;

  return (
    <>
      <CommandSeparator alwaysRender />
      <CommandGroup
        heading={`Easter Eggs · ${found}/${total}`}
        forceMount
        className="**:[[cmdk-group-heading]]:pt-1.5 **:[[cmdk-group-heading]]:pb-1"
      >
        <CommandItem
          value={
            isComplete
              ? "easter-egg-progress reset secrets hunt restart scavenger"
              : "easter-egg-progress scavenger hunt secrets hints"
          }
          forceMount
          disabled={!isComplete}
          aria-live="polite"
          onSelect={
            isComplete
              ? () => {
                  resetFoundSecrets();
                  siteToast.playful("The hunt begins again.", {
                    label: "Reset",
                  });
                }
              : undefined
          }
          className={
            isComplete
              ? "flex-col items-stretch gap-1.5 py-1.5!"
              : "cursor-default flex-col items-stretch gap-1.5 py-1.5! select-none hover:bg-transparent data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-100 data-[selected=true]:bg-transparent"
          }
        >
          <div className="relative h-1 w-full overflow-hidden rounded-full bg-border/60">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-foreground/30 transition-colors duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {isComplete ? (
            <div className="flex w-full flex-col gap-1">
              <p className="font-serif text-sm leading-snug text-display">
                Congratulations. You found them all.
              </p>
              <p className="font-mono text-[11px] leading-snug text-muted-foreground">
                Absolute legend. Click to reset the hunt.
              </p>
            </div>
          ) : (
            <p className="w-full font-mono text-[11px] leading-snug text-muted-foreground">
              {hint}
            </p>
          )}
        </CommandItem>
      </CommandGroup>
    </>
  );
}
