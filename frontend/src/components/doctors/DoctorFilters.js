"use client";

import { Search, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DatePicker from "@/components/ui/DatePicker";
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
  "h-10 w-full rounded-lg border border-teal-600 bg-white px-3 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:outline-none";

function FilterLabel({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block cursor-pointer text-xs font-medium text-slate-500"
    >
      {children}
    </label>
  );
}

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
    ...(meta?.specializations || []).map((item) => ({
      value: item,
      label: item,
    })),
  ];

  const hospitalOptions = [
    { value: "", label: "All hospitals" },
    ...(meta?.hospitals || []).map((item) => ({ value: item, label: item })),
  ];

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.03] sm:p-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="doctors-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search name, email, phone, hospital…"
          aria-label="Search doctors"
          className={`${CONTROL} pl-9`}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <FilterLabel htmlFor="doctors-specialization">Specialization</FilterLabel>
          <Select
            id="doctors-specialization"
            aria-label="Filter by specialization"
            value={filters.specialization}
            onChange={(value) => update("specialization", value)}
            options={specializationOptions}
          />
        </div>

        <div>
          <FilterLabel htmlFor="doctors-hospital">Hospital</FilterLabel>
          <Select
            id="doctors-hospital"
            aria-label="Filter by hospital"
            value={filters.hospital}
            onChange={(value) => update("hospital", value)}
            options={hospitalOptions}
          />
        </div>

        <div>
          <FilterLabel htmlFor="doctors-from">Added from</FilterLabel>
          <DatePicker
            id="doctors-from"
            value={filters.from}
            max={filters.to}
            onChange={(value) => update("from", value)}
            placeholder="Select date"
            aria-label="Added from date"
          />
        </div>

        <div>
          <FilterLabel htmlFor="doctors-to">Added to</FilterLabel>
          <DatePicker
            id="doctors-to"
            value={filters.to}
            min={filters.from}
            onChange={(value) => update("to", value)}
            placeholder="Select date"
            aria-label="Added to date"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-400">
          Filter doctors by specialization, hospital or the date they were added.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="doctors-sort" className="text-xs font-medium text-slate-500">
            Sort
          </label>
          <Select
            id="doctors-sort"
            size="sm"
            className="w-36"
            value={filters.sort}
            onChange={(value) => update("sort", value)}
            options={SORT_OPTIONS}
            aria-label="Sort doctors"
          />
          {active && (
            <Button variant="secondary" size="sm" onClick={onClear}>
              <X className="h-3.5 w-3.5" />
              Clear filters
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
