"use client";

import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export default function DoctorTable({ doctors, onEdit, onDelete }) {
  const router = useRouter();

  function openDetails(id) {
    router.push(`/doctors/${id}`);
  }

  return (
    <>
      {/* Phones: stacked cards. Tap the card for details; buttons keep their own action. */}
      <ul className="divide-y divide-slate-100 sm:hidden">
        {doctors.map((doctor) => (
          <li
            key={doctor._id}
            onClick={() => openDetails(doctor._id)}
            className="cursor-pointer p-4 transition hover:bg-slate-50/70 active:bg-teal-50/40"
          >
            <div className="flex items-start gap-3">
              <Avatar name={doctor.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">{doctor.name}</p>
                <p className="truncate text-xs text-slate-500">{doctor.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="teal">{doctor.specialization}</Badge>
                  <span className="inline-flex items-baseline gap-1 text-slate-700">
                    <span className="text-xs font-semibold">{doctor.patientCount ?? 0}</span>
                    <span className="text-xs text-slate-400">
                      patient{doctor.patientCount === 1 ? "" : "s"}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div className="min-w-0">
                <dt className="text-slate-400">Hospital</dt>
                <dd className="truncate font-medium text-slate-700">{doctor.hospital}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-slate-400">Phone</dt>
                <dd className="truncate font-medium text-slate-700">{doctor.phone}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-slate-400">Added</dt>
                <dd className="font-medium text-slate-700">{formatDate(doctor.createdAt)}</dd>
              </div>
            </dl>

            <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(doctor);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                variant="ghost-danger"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(doctor);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: table. Click a row for details; actions stay separate. */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 font-medium">Doctor</th>
              <th className="px-4 py-3 font-medium">Specialization</th>
              <th className="px-4 py-3 font-medium">Hospital</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Patients</th>
              <th className="px-4 py-3 font-medium">Added</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {doctors.map((doctor) => (
              <tr
                key={doctor._id}
                tabIndex={0}
                onClick={() => openDetails(doctor._id)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openDetails(doctor._id);
                  }
                }}
                className="cursor-pointer transition hover:bg-slate-50/70 focus-visible:bg-teal-50/50 focus-visible:outline-none"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={doctor.name} />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{doctor.name}</p>
                      <p className="truncate text-xs text-slate-500">{doctor.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <Badge tone="teal">{doctor.specialization}</Badge>
                </td>
                <td className="px-4 py-3.5 text-slate-600">{doctor.hospital}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{doctor.phone}</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-baseline gap-1.5 text-slate-700">
                    <span className="text-sm font-semibold">{doctor.patientCount ?? 0}</span>
                    <span className="text-xs text-slate-400">
                      patient{doctor.patientCount === 1 ? "" : "s"}
                    </span>
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                  {formatDate(doctor.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        onEdit(doctor);
                      }}
                      title="Edit doctor"
                      aria-label={`Edit ${doctor.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost-danger"
                      size="icon-sm"
                      onClick={(event) => {
                        event.stopPropagation();
                        onDelete(doctor);
                      }}
                      title="Delete doctor"
                      aria-label={`Delete ${doctor.name}`}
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
