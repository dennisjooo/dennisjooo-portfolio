import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PickGrid<T extends string | number>({
  options,
  value,
  onSelect,
  cols,
  className,
}: {
  options: { value: T; label: string }[];
  value: T | undefined;
  onSelect: (value: T) => void;
  cols: number;
  className?: string;
}) {
  return (
    <div
      className={cn("grid gap-1", className)}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {options.map((o) => (
        <Button
          key={o.value}
          type="button"
          size="sm"
          variant={o.value === value ? "default" : "ghost"}
          onClick={() => onSelect(o.value)}
          className="font-normal tabular-nums"
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}
