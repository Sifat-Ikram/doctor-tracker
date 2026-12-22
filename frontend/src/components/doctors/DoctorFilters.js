"use client";

import { Search, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DatePicker from "@/components/ui/DatePicker";
import { SORT_OPTIONS, mergeSpecializations } from "@/constants";
import { hasActiveFilters } from "@/lib/utils";

export const EMPTY_DOCTOR_FILTERS = {
  specialization: "",
  hospital: "",
  from: "",
  to: "",
  sort: "newest",
};

const CONTROL =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs transition focus:outline-none";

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

  const specializationOptions = [
    { value: "", label: "All specializations" },
    ...mergeSpecializations(meta?.specializations || []).map((item) => ({
      value: item,
      label: item,
    })),
  ];

  const hospitalOptions = [
    { value: "", label: "All hospitals" },
    ...(meta?.hospitals || []).map((item) => ({ value: item, label: item })),
  ];

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.03]">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
        <div className="relative col-span-2 lg:col-span-4">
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

        <div className="col-span-1 lg:col-span-2">
          <Select
            aria-label="Filter by specialization"
            value={filters.specialization}
            onChange={(value) => update("specialization", value)}
            options={specializationOptions}
          />
        </div>

        <div className="col-span-1 lg:col-span-2">
          <Select
            aria-label="Filter by hospital"
            value={filters.hospital}
            onChange={(value) => update("hospital", value)}
            options={hospitalOptions}
          />
        </div>

        <div className="col-span-1 lg:col-span-2">
          <span className="mb-1 block text-[11px] font-medium text-slate-500 lg:sr-only">
            Added from
          </span>
          <DatePicker
            value={filters.from}
            max={filters.to}
            onChange={(value) => update("from", value)}
            placeholder="Added from"
            aria-label="Added from date"
          />
        </div>

        <div className="col-span-1 lg:col-span-2">
          <span className="mb-1 block text-[11px] font-medium text-slate-500 lg:sr-only">
            Added to
          </span>
          <DatePicker
            value={filters.to}
            min={filters.from}
            onChange={(value) => update("to", value)}
            placeholder="Added to"
            aria-label="Added to date"
          />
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
          <Select
            id="doctors-sort"
            size="sm"
            className="min-w-32"
            value={filters.sort}
            onChange={(value) => update("sort", value)}
            options={SORT_OPTIONS}
            aria-label="Sort doctors"
          />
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
