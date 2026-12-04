"use client";

import { addMonths, addYears, format } from "date-fns";
import {
  CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { calendarDayFromInput } from "@/components/shots/format-shot-date";
import { SHOT_COPY } from "@/components/shots/shot-copy";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MONTHS = Array.from({ length: 12 }, (_, i) => ({
  value: i,
  label: format(new Date(2000, i, 1), "MMM"),
}));

function PickGrid<T extends string | number>({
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

export function DatePicker({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = calendarDayFromInput(value);
  const [month, setMonth] = useState(selected ?? new Date());
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const yearPageStart = Math.floor(month.getFullYear() / 12) * 12;

  const step = (dir: 1 | -1) =>
    setMonth(
      view === "days"
        ? addMonths(month, dir)
        : addYears(month, view === "months" ? dir : dir * 12),
    );

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setMonth(selected ?? new Date());
          setView("days");
        }
        if (!next) onBlur?.();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          id={id}
          variant="outline"
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className={cn(
            "h-11 w-full justify-between rounded-md border-input px-2.5 font-normal",
            !selected && "text-muted-foreground",
          )}
        >
          {selected ? format(selected, "d MMM yyyy") : SHOT_COPY.form.pickDate}
          <CalendarIcon aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-3" align="start">
        <div className="mb-2 flex items-center justify-between gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Previous"
            onClick={() => step(-1)}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="font-medium"
            onClick={() => setView(view === "days" ? "months" : "years")}
          >
            {view === "days" && format(month, "MMMM yyyy")}
            {view === "months" && format(month, "yyyy")}
            {view === "years" && `${yearPageStart} – ${yearPageStart + 11}`}
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next"
            onClick={() => step(1)}
          >
            <ChevronRight />
          </Button>
        </div>
        {view === "days" && (
          <Calendar
            mode="single"
            hideNavigation
            month={month}
            onMonthChange={setMonth}
            className="p-0 [--cell-size:--spacing(9)]"
            classNames={{ month_caption: "hidden", root: "w-full" }}
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              onChange(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }}
          />
        )}
        {view === "months" && (
          <PickGrid
            cols={3}
            className="py-1"
            options={MONTHS}
            value={
              selected && selected.getFullYear() === month.getFullYear()
                ? selected.getMonth()
                : undefined
            }
            onSelect={(m) => {
              setMonth(new Date(month.getFullYear(), m, 1));
              setView("days");
            }}
          />
        )}
        {view === "years" && (
          <PickGrid
            cols={3}
            className="py-1"
            options={Array.from({ length: 12 }, (_, i) => ({
              value: yearPageStart + i,
              label: String(yearPageStart + i),
            }))}
            value={selected?.getFullYear()}
            onSelect={(y) => {
              setMonth(new Date(y, month.getMonth(), 1));
              setView("months");
            }}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
