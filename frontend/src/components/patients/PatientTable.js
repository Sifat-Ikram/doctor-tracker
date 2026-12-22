"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { CONDITION_TONES } from "@/constants";
import { formatDate } from "@/lib/utils";

function DoctorCell({ doctor }) {
  if (!doctor?._id && !doctor) {
    return <span className="text-sm italic text-slate-400">Unassigned</span>;
  }

  return (
    <Link
      href={`/doctors/${doctor._id || doctor}`}
      className="group block max-w-[200px] cursor-pointer"
    >
      <span className="block truncate font-medium text-slate-700 group-hover:text-teal-700">
        {doctor.name || "View doctor"}
      </span>
      {doctor.specialization && (
        <span className="block truncate text-xs text-slate-400">{doctor.specialization}</span>
      )}
    </Link>
  );
}

export default function PatientTable({
  patients,
  onEdit,
  onDelete,
  showDoctor = true,
  editLabel = "Edit patient",
}) {
  return (
    <>
      {/* Phones: stacked cards */}
      <ul className="divide-y divide-slate-100 sm:hidden">
        {patients.map((patient) => (
          <li key={patient._id} className="p-4">
            <div className="flex items-start gap-3">
              <Avatar name={patient.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{patient.name}</p>
                <p className="truncate text-xs text-slate-500">{patient.phone}</p>
              </div>
              <Badge tone={patient.status === "Active" ? "emerald" : "rose"} dot>
                {patient.status}
              </Badge>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div className="min-w-0">
                <dt className="text-slate-400">Age / Gender</dt>
                <dd className="text-slate-700">
                  {patient.age} <span className="text-slate-300">·</span> {patient.gender}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-slate-400">Condition</dt>
                <dd className="mt-0.5">
                  <Badge tone={CONDITION_TONES[patient.condition] || "slate"}>
                    {patient.condition}
                  </Badge>
                </dd>
              </div>
              {showDoctor && (
                <div className="min-w-0">
                  <dt className="text-slate-400">Doctor</dt>
                  <dd className="mt-0.5">
                    <DoctorCell doctor={patient.doctor} />
                  </dd>
                </div>
              )}
              <div className="min-w-0">
                <dt className="text-slate-400">Registered</dt>
                <dd className="text-slate-700">{formatDate(patient.createdAt)}</dd>
              </div>
            </dl>

            <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
              <Button variant="ghost" size="sm" onClick={() => onEdit(patient)}>
                <Pencil className="h-3.5 w-3.5" />
                {editLabel}
              </Button>
              <Button variant="ghost-danger" size="sm" onClick={() => onDelete(patient)}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: table */}
      <div className="hidden overflow-x-auto sm:block">
        <table
          className={`w-full border-collapse text-left text-sm ${showDoctor ? "min-w-[980px]" : "min-w-[840px]"}`}
        >
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wider text-slate-500">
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
            {patients.map((patient) => (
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
                    <DoctorCell doctor={patient.doctor} />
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
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
