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
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-900/[0.03] sm:p-5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="patients-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by patient name, email or phone…"
          aria-label="Search patients"
          className={`${CONTROL} pl-9`}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-3 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
        <div>
          <FilterLabel htmlFor="patients-condition">Condition</FilterLabel>
          <Select
            id="patients-condition"
            aria-label="Filter by condition"
            value={filters.condition}
            onChange={(value) => update("condition", value)}
            options={[
              { value: "", label: "All conditions" },
              ...PATIENT_CONDITIONS.map((item) => ({ value: item, label: item })),
            ]}
          />
        </div>

        <div>
          <FilterLabel htmlFor="patients-status">Status</FilterLabel>
          <Select
            id="patients-status"
            aria-label="Filter by status"
            value={filters.status}
            onChange={(value) => update("status", value)}
            options={[
              { value: "", label: "All statuses" },
              ...PATIENT_STATUSES.map((item) => ({ value: item, label: item })),
            ]}
          />
        </div>

        <div>
          <FilterLabel htmlFor="patients-gender">Gender</FilterLabel>
          <Select
            id="patients-gender"
            aria-label="Filter by gender"
            value={filters.gender}
            onChange={(value) => update("gender", value)}
            options={[
              { value: "", label: "All genders" },
              ...GENDERS.map((item) => ({ value: item, label: item })),
            ]}
          />
        </div>

        {showDoctor && (
          <div>
            <FilterLabel htmlFor="patients-doctor">Doctor</FilterLabel>
            <Select
              id="patients-doctor"
              aria-label="Filter by doctor"
              value={filters.doctor}
              onChange={(value) => update("doctor", value)}
              options={doctorOptions}
            />
          </div>
        )}

        <div>
          <FilterLabel htmlFor="patients-from">Registered from</FilterLabel>
          <DatePicker
            id="patients-from"
            value={filters.from}
            max={filters.to}
            onChange={(value) => update("from", value)}
            placeholder="Select date"
            aria-label="Registered from date"
          />
        </div>

        <div>
          <FilterLabel htmlFor="patients-to">Registered to</FilterLabel>
          <DatePicker
            id="patients-to"
            value={filters.to}
            min={filters.from}
            onChange={(value) => update("to", value)}
            placeholder="Select date"
            aria-label="Registered to date"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-400">
          Filter patients by condition, status, gender{showDoctor ? ", doctor" : ""} or registration
          date.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="patients-sort" className="text-xs font-medium text-slate-500">
            Sort
          </label>
          <Select
            id="patients-sort"
            size="sm"
            className="w-36"
            value={filters.sort}
            onChange={(value) => update("sort", value)}
            options={SORT_OPTIONS}
            aria-label="Sort patients"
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
