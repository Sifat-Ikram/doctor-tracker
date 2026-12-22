"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import { cn } from "@/lib/utils";

const TRIGGER =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-sm shadow-xs transition focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const SIZES = {
  md: "h-10",
  sm: "h-8 rounded-lg px-2 text-xs",
};

export default function Select({
  value,
  onChange,
  options = [],
  id,
  disabled = false,
  error = false,
  size = "md",
  placeholder = "Select",
  className,
  menuClassName,
  "aria-label": ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const item = listRef.current?.children?.[activeIndex];
    item?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function openMenu() {
    if (disabled) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(index) {
    const option = options[index];
    if (!option) return;
    onChange?.(option.value);
    closeMenu();
  }

  function handleKeyDown(event) {
    if (disabled) return;

    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) => (index + step + options.length) % options.length);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(activeIndex);
      else openMenu();
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        ref={triggerRef}
        id={id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={cn(
          TRIGGER,
          SIZES[size] || SIZES.md,
          error ? "border-rose-300" : "border-teal-200 hover:border-teal-300",
          open && "border-teal-400",
          disabled && "cursor-not-allowed bg-slate-50 text-slate-500"
        )}
      >
        <span className={cn("truncate", !selected && "text-slate-400")}>
          {selected ? selected.label : placeholder}
        </span>
        <FiChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-teal-600 transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          role="listbox"
          aria-label={ariaLabel}
          onMouseLeave={() => setActiveIndex(-1)}
          className={cn(
            "animate-fade-in absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-teal-200 bg-white p-1 shadow-lg shadow-teal-900/10",
            menuClassName
          )}
        >
          {options.length === 0 && (
            <li className="px-2.5 py-2 text-sm text-slate-400">No options</li>
          )}

          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;

            return (
              <li key={option.value || option.label} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(index)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                    isActive
                      ? "bg-teal-600 text-white"
                      : isSelected
                        ? "bg-teal-50 text-teal-700"
                        : "text-slate-700",
                    size === "sm" && "py-1.5 text-xs"
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <FiCheck
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isActive ? "text-white" : "text-teal-600"
                      )}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
