"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiChevronDown, FiPlus } from "react-icons/fi";
import { cn } from "@/lib/utils";

const FIELD =
  "h-10 w-full rounded-lg border bg-white pl-3 pr-9 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const MENU_MOTION = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.98 },
  transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
};

// Text input with a list of options. The user can pick one, type a new value, or add it.
export default function Combobox({
  id,
  value = "",
  onChange,
  options = [],
  onAdd,
  placeholder = "Select or type to add",
  maxLength,
  disabled = false,
  error = false,
  className,
  "aria-label": ariaLabel,
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const trimmedValue = value.trim();
  const selected =
    options.find((option) => option.toLowerCase() === trimmedValue.toLowerCase()) || null;

  const items = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = needle
      ? options.filter((option) => option.toLowerCase().includes(needle))
      : options;
    const list = filtered.map((option) => ({ type: "option", value: option }));
    const canAdd =
      Boolean(onAdd) &&
      trimmedValue.length > 0 &&
      !options.some((option) => option.toLowerCase() === trimmedValue.toLowerCase());
    if (canAdd) list.push({ type: "add", value: trimmedValue });
    return list;
  }, [options, query, onAdd, trimmedValue]);

  const safeActiveIndex = activeIndex >= 0 && activeIndex < items.length ? activeIndex : -1;

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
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
    setQuery("");
    const selectedIndex = options.findIndex(
      (option) => option.toLowerCase() === trimmedValue.toLowerCase()
    );
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    setActiveIndex(-1);
  }

  function choose(item) {
    if (!item) return;
    if (item.type === "add") onAdd?.(item.value);
    onChange?.(item.value);
    setQuery("");
    closeMenu();
    inputRef.current?.focus();
  }

  function handleInputChange(event) {
    const next = event.target.value;
    onChange?.(next);
    setQuery(next);
    setActiveIndex(0);
    setOpen(true);
  }

  function handleKeyDown(event) {
    if (disabled) return;

    if (event.key === "Escape") {
      if (open) event.stopPropagation();
      closeMenu();
      return;
    }

    if (event.key === "Tab") {
      closeMenu();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (!items.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((index) => (index + step + items.length) % items.length);
      return;
    }

    if (event.key === "Enter" && open) {
      if (!items.length) {
        closeMenu();
        return;
      }
      event.preventDefault();
      choose(items[safeActiveIndex >= 0 ? safeActiveIndex : 0]);
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && safeActiveIndex >= 0 ? `${listId}-${safeActiveIndex}` : undefined}
        aria-invalid={error ? "true" : undefined}
        value={value}
        onChange={handleInputChange}
        onFocus={() => {
          if (!open) openMenu();
        }}
        onClick={() => {
          if (!open) openMenu();
        }}
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget)) closeMenu();
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        className={cn(
          FIELD,
          error ? "border-rose-300" : "border-teal-600"
        )}
      />

      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label={open ? "Hide options" : "Show options"}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (open) {
            closeMenu();
          } else {
            openMenu();
            inputRef.current?.focus();
          }
        }}
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-teal-600 transition hover:bg-teal-50 disabled:cursor-not-allowed"
      >
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="flex"
          aria-hidden="true"
        >
          <FiChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            key="combobox-menu"
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            onMouseLeave={() => setActiveIndex(-1)}
            {...MENU_MOTION}
            className="absolute left-0 z-50 mt-1.5 max-h-60 w-max min-w-full max-w-[calc(100vw-2rem)] origin-top overflow-y-auto rounded-xl border border-teal-600 bg-white p-1 shadow-lg shadow-teal-900/10"
          >
            {items.length === 0 && (
              <li className="px-2.5 py-2 text-sm text-slate-400">No options</li>
            )}

            {items.map((item, index) => {
              const isActive = index === safeActiveIndex;
              const isSelected = item.type === "option" && item.value === selected;

              return (
                <li
                  key={`${item.type}-${item.value}`}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(item)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                      isActive
                        ? "bg-teal-600 text-white"
                        : isSelected
                          ? "bg-teal-50 text-teal-700"
                          : "text-slate-700"
                    )}
                  >
                    {item.type === "add" ? (
                      <span className="flex min-w-0 items-center gap-1.5">
                        <FiPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Add &ldquo;{item.value}&rdquo;
                        </span>
                      </span>
                    ) : (
                      <>
                        <span className="truncate">{item.value}</span>
                        {isSelected && (
                          <FiCheck
                            className={cn(
                              "h-3.5 w-3.5 shrink-0",
                              isActive ? "text-white" : "text-teal-600"
                            )}
                            aria-hidden="true"
                          />
                        )}
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
