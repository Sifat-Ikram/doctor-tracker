"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { CONDITION_TONES } from "@/constants";
import { formatDate } from "@/lib/utils";

export default function PatientTable({
  patients,
  onEdit,
  onDelete,
  showDoctor = true,
  editLabel = "Edit patient",
}) {
  return (
    <div className="overflow-x-auto">
      <table
        className={`w-full border-collapse text-left text-sm ${showDoctor ? "min-w-[980px]" : "min-w-[840px]"}`}
      >
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
            <th className="px-5 py-3 font-medium">Patient</th>
            <th className="px-4 py-3 font-medium">Age / Gender</th>
            <th className="px-4 py-3 font-medium">Condition</th>
            {showDoctor && <th className="px-4 py-3 font-medium">Doctor</th>}
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Registered</th>
            <th className="px-5 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {patients.map((patient) => {
            const doctor = patient.doctor;
            return (
              <tr key={patient._id} className="transition hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={patient.name} />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{patient.name}</p>
                      <p className="truncate text-xs text-slate-500">{patient.phone}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                  {patient.age} <span className="text-slate-300">·</span> {patient.gender}
                </td>
                <td className="px-4 py-3.5">
                  <Badge tone={CONDITION_TONES[patient.condition] || "slate"}>
                    {patient.condition}
                  </Badge>
                </td>
                {showDoctor && (
                  <td className="px-4 py-3.5">
                    {doctor?._id || doctor ? (
                      <Link
                        href={`/doctors/${doctor._id || doctor}`}
                        className="group block max-w-[200px]"
                      >
                        <span className="block truncate font-medium text-slate-700 group-hover:text-teal-700">
                          {doctor.name || "View doctor"}
                        </span>
                        {doctor.specialization && (
                          <span className="block truncate text-xs text-slate-400">
                            {doctor.specialization}
                          </span>
                        )}
                      </Link>
                    ) : (
                      <span className="text-sm italic text-slate-400">Unassigned</span>
                    )}
                  </td>
                )}
                <td className="px-4 py-3.5">
                  <Badge tone={patient.status === "Active" ? "emerald" : "rose"} dot>
                    {patient.status}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                  {formatDate(patient.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(patient)}
                      title={editLabel}
                      aria-label={`${editLabel}: ${patient.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost-danger"
                      size="icon-sm"
                      onClick={() => onDelete(patient)}
                      title="Delete patient"
                      aria-label={`Delete ${patient.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
