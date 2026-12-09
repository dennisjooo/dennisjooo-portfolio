import { ContactLoader } from "@/components/loader/ContactLoader";
import { cn } from "@/lib/utils";

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-lg bg-muted/20", className)}
      aria-hidden="true"
    />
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
