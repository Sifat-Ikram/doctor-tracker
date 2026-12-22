"use client";

import { forwardRef } from "react";
import DatePickerBase from "react-datepicker";
import { flip, shift } from "@floating-ui/react";
import { FiCalendar, FiX } from "react-icons/fi";
import { cn } from "@/lib/utils";
import "react-datepicker/dist/react-datepicker.css";

// Filters keep dates as "YYYY-MM-DD" strings, which is also what the API expects.
export function parseDate(value) {
  if (!value) return null;
  const [year, month, day] = String(value).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export function formatDate(date) {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Keep the calendar inside the viewport. It opens aligned to the right edge of the field,
// flips left or up when there is no room, and shifts away from the screen edges.
const POPPER_MODIFIERS = [
  flip({
    padding: 12,
    fallbackPlacements: ["bottom-end", "bottom-start", "top-end", "top-start"],
  }),
  shift({ padding: 12, crossAxis: true }),
];

const Trigger = forwardRef(function Trigger(
  { value, onClick, onClear, placeholder, disabled, error, id, ariaLabel },
  ref
) {
  return (
    <div className="relative">
      <button
        type="button"
        ref={ref}
        id={id}
        onClick={onClick}
        disabled={disabled}
        aria-label={ariaLabel || placeholder}
        className={cn(
          "flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 text-left text-sm shadow-xs transition focus:outline-none",
          error ? "border-rose-300" : "border-teal-600",
          value ? "text-slate-900" : "text-slate-400",
          value && !disabled && "pr-8",
          disabled && "cursor-not-allowed bg-slate-50 text-slate-500"
        )}
      >
        <FiCalendar className="h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
        <span className="flex-1 truncate">{value || placeholder}</span>
      </button>

      {value && !disabled && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onClear?.();
          }}
          aria-label="Clear date"
          className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-teal-50 hover:text-teal-700"
        >
          <FiX className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
});

export default function DatePicker({
  value,
  onChange,
  min,
  max,
  placeholder = "Select date",
  disabled = false,
  error = false,
  id,
  className,
  "aria-label": ariaLabel,
}) {
  return (
    <div className={cn("w-full", className)}>
      <DatePickerBase
        selected={parseDate(value)}
        onChange={(date) => onChange?.(formatDate(date))}
        minDate={parseDate(min)}
        maxDate={parseDate(max)}
        dateFormat="dd MMM yyyy"
        placeholderText={placeholder}
        showPopperArrow={false}
        disabled={disabled}
        calendarClassName="doctor-datepicker"
        wrapperClassName="w-full"
        popperPlacement="bottom-end"
        popperProps={{ strategy: "fixed" }}
        popperModifiers={POPPER_MODIFIERS}
        customInput={
          <Trigger
            placeholder={placeholder}
            disabled={disabled}
            error={error}
            id={id}
            ariaLabel={ariaLabel}
            onClear={() => onChange?.("")}
          />
        }
      />
    </div>
  );
}
