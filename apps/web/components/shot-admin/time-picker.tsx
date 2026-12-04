"use client";

import { ClockIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");
const ROW = 36; // px, must match h-9
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const HOURS = range(24);
const MINUTES = range(60);

/** Vertical scroll-snap wheel; the row centered under the highlight is the value. */
function Wheel({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: number[];
  value: number | undefined;
  onChange: (value: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scrollTo = (i: number, behavior: ScrollBehavior) =>
    ref.current?.scrollTo({ top: i * ROW, behavior });

  useEffect(() => {
    scrollTo(value ?? 0, "instant");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only position on mount
  }, []);

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      className="relative z-10 h-45 w-16 snap-y snap-mandatory [scrollbar-width:none] overflow-y-auto py-18 [&::-webkit-scrollbar]:hidden"
      onScroll={(e) => {
        const el = e.currentTarget;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          const i = Math.round(el.scrollTop / ROW);
          const next = options[i];
          if (next !== undefined && next !== value) onChange(next);
        }, 120);
      }}
    >
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          role="option"
          aria-selected={o === value}
          onClick={() => scrollTo(i, "smooth")}
          className={cn(
            "flex h-9 w-full snap-center items-center justify-center text-lg tabular-nums transition-colors",
            o === value ? "font-semibold" : "text-muted-foreground",
          )}
        >
          {pad(o)}
        </button>
      ))}
    </div>
  );
}

/** value is "HH:mm" or "" */
export function TimePicker({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  "aria-label": ariaLabel,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [h, m] = value ? value.split(":").map(Number) : [undefined, undefined];

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          id={id}
          variant="outline"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(
            "h-11 w-full justify-between rounded-md border-input px-2.5 font-normal",
            !value && "text-muted-foreground",
          )}
        >
          {value || "--:--"}
          <ClockIcon aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="end">
        <div className="relative flex gap-1">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-md bg-muted"
          />
          <Wheel
            label="Hour"
            options={HOURS}
            value={h}
            onChange={(v) => onChange(`${pad(v)}:${pad(m ?? 0)}`)}
          />
          <span
            aria-hidden
            className="z-10 flex items-center text-lg font-medium"
          >
            :
          </span>
          <Wheel
            label="Minute"
            options={MINUTES}
            value={m}
            onChange={(v) => onChange(`${pad(h ?? 0)}:${pad(v)}`)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
