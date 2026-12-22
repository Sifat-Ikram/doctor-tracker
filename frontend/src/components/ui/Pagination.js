"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "@/constants";
import { cn, getPageNumbers } from "@/lib/utils";

const BTN =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-40";

export default function Pagination({ pagination, onPageChange, onLimitChange, disabled = false }) {
  if (!pagination) return null;

  const { page, limit, total, totalPages } = pagination;
  if (!total) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const pages = getPageNumbers(page, totalPages);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
        <span>
          Showing <span className="font-medium text-slate-700">{from}–{to}</span> of{" "}
          <span className="font-medium text-slate-700">{total}</span>
        </span>
        {onLimitChange && (
          <label className="flex items-center gap-1.5">
            <span>Rows per page</span>
            <select
              value={limit}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              disabled={disabled}
              className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          className={cn(BTN, "text-slate-600 hover:bg-slate-100")}
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((item, index) =>
          item === "..." ? (
            <span key={`gap-${index}`} className="px-1 text-xs text-slate-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              disabled={disabled}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                BTN,
                item === page
                  ? "bg-teal-600 text-white shadow-sm shadow-teal-600/20"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          className={cn(BTN, "text-slate-600 hover:bg-slate-100")}
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
