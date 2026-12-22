import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export default function RecentPatients({ patients = [] }) {
  if (!patients.length) {
    return <p className="py-8 text-center text-sm text-slate-500">No patients added yet.</p>;
  }

  return (
    <ul className="divide-y divide-slate-100">
      {patients.map((patient) => (
        <li key={patient._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <Avatar name={patient.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">{patient.name}</p>
            <p className="truncate text-xs text-slate-500">
              {patient.condition} · {patient.doctor?.name || "Unassigned"} ·{" "}
              {formatDate(patient.createdAt)}
            </p>
          </div>
          <Badge tone={patient.status === "Active" ? "emerald" : "rose"} dot>
            {patient.status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
