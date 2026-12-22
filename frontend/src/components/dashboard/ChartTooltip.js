import { formatNumber } from "@/lib/utils";

// Shared tooltip for the Recharts charts.
// Recharts passes active, payload and label to the element given to <Tooltip content={...} />.
export default function ChartTooltip({ active, payload, label, labelFormatter, valueLabel = "Patients" }) {
  if (!active || !payload?.length) return null;

  const item = payload[0];
  const title = labelFormatter ? labelFormatter(label, item) : label || item?.name || "";

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg shadow-slate-900/5">
      <p className="font-medium text-slate-700">{title}</p>
      <p className="mt-0.5 text-slate-500">
        {valueLabel}: <span className="font-semibold text-slate-900">{formatNumber(item.value)}</span>
      </p>
    </div>
  );
}
