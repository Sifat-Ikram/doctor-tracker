"use client";

import { Search, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { SORT_OPTIONS } from "@/constants";
import { hasActiveFilters } from "@/lib/utils";

export const EMPTY_DOCTOR_FILTERS = {
  specialization: "",
  hospital: "",
  from: "",
  to: "",
  sort: "newest",
};

const CONTROL =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs transition focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20";

export default function DoctorFilters({
  search,
  onSearchChange,
  filters,
  onChange,
  onClear,
  meta,
}) {
  const update = (field, value) => onChange({ ...filters, [field]: value });
  const active = Boolean(search) || hasActiveFilters(filters);

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.03]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, email, phone, hospital…"
            aria-label="Search doctors"
            className={`${CONTROL} pl-9`}
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by specialization"
            value={filters.specialization}
            onChange={(event) => update("specialization", event.target.value)}
          >
            <option value="">All specializations</option>
            {(meta?.specializations || []).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div className="lg:col-span-2">
          <Select
            aria-label="Filter by hospital"
            value={filters.hospital}
            onChange={(event) => update("hospital", event.target.value)}
          >
            <option value="">All hospitals</option>
            {(meta?.hospitals || []).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div className="lg:col-span-2">
          <label className="block">
            <span className="sr-only">Added from date</span>
            <input
              type="date"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(event) => update("from", event.target.value)}
              title="Added from"
              aria-label="Added from date"
              className={CONTROL}
            />
          </label>
        </div>

        <div className="lg:col-span-2">
          <label className="block">
            <span className="sr-only">Added to date</span>
            <input
              type="date"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(event) => update("to", event.target.value)}
              title="Added to"
              aria-label="Added to date"
              className={CONTROL}
            />
          </label>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-400">
          Filter doctors by the date they were added, specialization or hospital.
        </p>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="doctors-sort">
            Sort doctors
          </label>
          <select
            id="doctors-sort"
            value={filters.sort}
            onChange={(event) => update("sort", event.target.value)}
            className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {active && (
            <Button variant="ghost" size="sm" onClick={onClear}>
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
