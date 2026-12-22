"use client";

import { Search, X } from "lucide-react";
import Button from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { GENDERS, PATIENT_CONDITIONS, PATIENT_STATUSES, SORT_OPTIONS } from "@/constants";
import { hasActiveFilters } from "@/lib/utils";

export const EMPTY_PATIENT_FILTERS = {
  condition: "",
  status: "",
  gender: "",
  doctor: "",
  from: "",
  to: "",
  sort: "newest",
};

const CONTROL =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs transition focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20";

export default function PatientFilters({
  search,
  onSearchChange,
  filters,
  onChange,
  onClear,
  meta,
  showDoctor = true,
}) {
  const update = (field, value) => onChange({ ...filters, [field]: value });
  const active = Boolean(search) || hasActiveFilters(filters);

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.03]">
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by patient name, email or phone…"
            aria-label="Search patients"
            className={`${CONTROL} pl-9`}
          />
        </div>

        <Select
          aria-label="Filter by condition"
          value={filters.condition}
          onChange={(event) => update("condition", event.target.value)}
        >
          <option value="">All conditions</option>
          {PATIENT_CONDITIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) => update("status", event.target.value)}
        >
          <option value="">All statuses</option>
          {PATIENT_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by gender"
          value={filters.gender}
          onChange={(event) => update("gender", event.target.value)}
        >
          <option value="">All genders</option>
          {GENDERS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        {showDoctor && (
          <Select
            aria-label="Filter by doctor"
            value={filters.doctor}
            onChange={(event) => update("doctor", event.target.value)}
          >
            <option value="">All doctors</option>
            <option value="unassigned">Unassigned (Cancelled)</option>
            {(meta?.doctors || []).map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.name}
              </option>
            ))}
          </Select>
        )}

        <label className="block">
          <span className="mb-1 block text-[11px] font-medium text-slate-500">Registered from</span>
          <input
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => update("from", event.target.value)}
            className={CONTROL}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[11px] font-medium text-slate-500">Registered to</span>
          <input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => update("to", event.target.value)}
            className={CONTROL}
          />
        </label>

        <div className="flex items-end gap-2">
          <label className="block flex-1">
            <span className="mb-1 block text-[11px] font-medium text-slate-500">Sort by</span>
            <select
              value={filters.sort}
              onChange={(event) => update("sort", event.target.value)}
              aria-label="Sort patients"
              className={`${CONTROL} cursor-pointer`}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {active && (
            <Button
              variant="ghost"
              size="md"
              onClick={onClear}
              title="Clear filters"
              aria-label="Clear filters"
              className="px-2.5"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
