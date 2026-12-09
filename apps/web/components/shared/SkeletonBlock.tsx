import { ContactLoader } from "@/components/loader/ContactLoader";
import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn("skeleton-breathe bg-muted", className)}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({
  className,
  widths,
}: {
  className?: string;
  widths: string[];
}) {
  return (
    <div className={className} aria-hidden="true">
      {widths.map((width, i) => (
        <div key={i} className="flex h-lh items-center">
          <SkeletonBlock className={cn("h-[0.7em]", width)} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonImage({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid place-items-center bg-muted text-muted-foreground",
        className,
      )}
      aria-hidden="true"
    >
      <ContactLoader size="md" />
    </div>
  );
}
