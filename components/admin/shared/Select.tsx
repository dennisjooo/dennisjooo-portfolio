"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectSize = "field" | "compact";

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  size?: SelectSize;
  className?: string;
  id?: string;
  "aria-label"?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = "Choose",
  name,
  required,
  disabled,
  size = "field",
  className,
  id,
  "aria-label": ariaLabel,
}: SelectProps) {
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const typeaheadRef = useRef("");
  const typeaheadTimer = useRef<number>(0);

  const selected = options.find((option) => option.value === value);
  const compact = size === "compact";

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  const commit = useCallback(
    (next: string) => {
      onChange(next);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange],
  );

  const openMenu = useCallback(() => {
    const selectedIndex = options.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [options, value]);

  useEffect(() => () => window.clearTimeout(typeaheadTimer.current), []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [close, open]);

  const moveActive = (delta: number) => {
    setActiveIndex((current) => {
      return (current + delta + options.length) % options.length;
    });
  };

  const handleTypeahead = (key: string) => {
    const next = `${typeaheadRef.current}${key.toLowerCase()}`;
    typeaheadRef.current = next;
    window.clearTimeout(typeaheadTimer.current);
    typeaheadTimer.current = window.setTimeout(() => {
      typeaheadRef.current = "";
    }, 400);
    const match = options.findIndex((option) =>
      option.label.toLowerCase().startsWith(next),
    );
    if (match >= 0) setActiveIndex(match);
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (disabled) return;
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (event.key === "ArrowDown") moveActive(1);
      if (event.key === "ArrowUp") moveActive(-1);
      if (event.key === "Enter" || event.key === " ") {
        const option = options[activeIndex];
        if (option) commit(option.value);
      }
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
      if (!open) openMenu();
      handleTypeahead(event.key);
    }
  };

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative",
        compact ? "inline-flex shrink-0" : "w-full",
        open && "z-50",
        className,
      )}
    >
      {name ? (
        <input type="hidden" name={name} value={value} required={required} />
      ) : null}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-required={required}
        onClick={() => {
          if (disabled) return;
          if (open) setOpen(false);
          else openMenu();
        }}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-4 rounded-sm border border-border bg-popover text-left outline-none transition-colors",
          "focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-foreground",
          compact ? "w-[15.5rem] px-4 py-2.5 text-sm" : "px-4 py-3",
        )}
      >
        <span
          className={cn(
            "min-w-0 truncate",
            selected ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div
          id={listboxId}
          role="listbox"
          aria-activedescendant={`${listboxId}-option-${activeIndex}`}
          className="absolute left-0 top-[calc(100%+4px)] z-50 max-h-60 w-max min-w-full overflow-y-auto rounded-sm border border-border bg-popover py-1 text-popover-foreground"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <button
                key={option.value || `empty-${index}`}
                type="button"
                tabIndex={-1}
                role="option"
                id={`${listboxId}-option-${index}`}
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commit(option.value)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-sm outline-none",
                  isActive && "bg-muted",
                  isSelected && "font-medium",
                )}
              >
                <span className="whitespace-nowrap">{option.label}</span>
                {isSelected ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <span className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
