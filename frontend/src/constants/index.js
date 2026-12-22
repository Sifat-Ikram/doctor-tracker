export const DOCTOR_SPECIALIZATIONS = [
  "Cardiology",
  "Dermatology",
  "Neurology",
  "Pediatrics",
  "Orthopedics",
  "General Medicine",
  "Gynecology",
  "ENT",
  "Ophthalmology",
  "Psychiatry",
  "Dentistry",
  "Other",
];

// Fixed options first (in the given order), then saved or used values. Duplicates are ignored.
export function mergeSpecializations(extra = []) {
  const seen = new Set();
  const result = [];
  for (const item of [...DOCTOR_SPECIALIZATIONS, ...extra]) {
    const value = typeof item === "string" ? item.trim() : "";
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(value);
  }
  return result;
}

export const PATIENT_CONDITIONS = [
  "Diabetes",
  "Hypertension",
  "Heart Disease",
  "Asthma",
  "Arthritis",
  "Cancer",
  "Thyroid",
  "Other",
];

export const GENDERS = ["Male", "Female", "Other"];

export const PATIENT_STATUSES = ["Active", "Cancelled"];

export const PAGE_SIZE_OPTIONS = [10, 20, 50];
export const DEFAULT_PAGE_SIZE = 10;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name_asc", label: "Name (A–Z)" },
  { value: "name_desc", label: "Name (Z–A)" },
];

// Chart colors (one per condition) and matching badge tones.
export const CONDITION_COLORS = {
  Diabetes: "#0d9488",
  Hypertension: "#0ea5e9",
  "Heart Disease": "#f43f5e",
  Asthma: "#8b5cf6",
  Arthritis: "#f59e0b",
  Cancer: "#64748b",
  Thyroid: "#10b981",
  Other: "#94a3b8",
};

export const CONDITION_TONES = {
  Diabetes: "teal",
  Hypertension: "sky",
  "Heart Disease": "rose",
  Asthma: "violet",
  Arthritis: "amber",
  Cancer: "slate",
  Thyroid: "emerald",
  Other: "slate",
};

export const CHART_PALETTE = ["#0d9488", "#0ea5e9", "#f59e0b", "#8b5cf6", "#f43f5e", "#10b981", "#64748b", "#94a3b8"];
