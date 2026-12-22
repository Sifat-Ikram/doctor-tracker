"use client";

import { Search, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DatePicker from "@/components/ui/DatePicker";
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
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-xs transition focus:outline-none";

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

  const doctorOptions = [
    { value: "", label: "All doctors" },
    { value: "unassigned", label: "Unassigned (Cancelled)" },
    ...(meta?.doctors || []).map((doctor) => ({
      value: doctor._id,
      label: doctor.name,
    })),
  ];

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.03]">
      <div className="grid grid-cols-2 items-end gap-3 lg:grid-cols-4">
        <div className="relative col-span-2 lg:col-span-4">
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
          onChange={(value) => update("condition", value)}
          options={[
            { value: "", label: "All conditions" },
            ...PATIENT_CONDITIONS.map((item) => ({ value: item, label: item })),
          ]}
        />

        <Select
          aria-label="Filter by status"
          value={filters.status}
          onChange={(value) => update("status", value)}
          options={[
            { value: "", label: "All statuses" },
            ...PATIENT_STATUSES.map((item) => ({ value: item, label: item })),
          ]}
        />

        <Select
          aria-label="Filter by gender"
          value={filters.gender}
          onChange={(value) => update("gender", value)}
          options={[
            { value: "", label: "All genders" },
            ...GENDERS.map((item) => ({ value: item, label: item })),
          ]}
        />

        {showDoctor && (
          <Select
            aria-label="Filter by doctor"
            value={filters.doctor}
            onChange={(value) => update("doctor", value)}
            options={doctorOptions}
          />
        )}

        <div className="col-span-1">
          <span className="mb-1 block text-[11px] font-medium text-slate-500">Registered from</span>
          <DatePicker
            value={filters.from}
            max={filters.to}
            onChange={(value) => update("from", value)}
            placeholder="Select date"
            aria-label="Registered from date"
          />
        </div>

        <div className="col-span-1">
          <span className="mb-1 block text-[11px] font-medium text-slate-500">Registered to</span>
          <DatePicker
            value={filters.to}
            min={filters.from}
            onChange={(value) => update("to", value)}
            placeholder="Select date"
            aria-label="Registered to date"
          />
        </div>

        <div className="col-span-2 flex items-end gap-2 lg:col-span-2">
          <div className="flex-1">
            <span className="mb-1 block text-[11px] font-medium text-slate-500">Sort by</span>
            <Select
              value={filters.sort}
              onChange={(value) => update("sort", value)}
              options={SORT_OPTIONS}
              aria-label="Sort patients"
            />
          </div>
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
