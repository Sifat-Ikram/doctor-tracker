"use client";

import Link from "next/link";
import { Eye, Pencil, Trash2 } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export default function DoctorTable({ doctors, onEdit, onDelete }) {
  return (
    <>
      {/* Phones: stacked cards */}
      <ul className="divide-y divide-slate-100 sm:hidden">
        {doctors.map((doctor) => (
          <li key={doctor._id} className="p-4">
            <div className="flex items-start gap-3">
              <Avatar name={doctor.name} />
              <div className="min-w-0 flex-1">
                <Link
                  href={`/doctors/${doctor._id}`}
                  className="block cursor-pointer truncate font-medium text-slate-900 hover:text-teal-700"
                >
                  {doctor.name}
                </Link>
                <p className="truncate text-xs text-slate-500">{doctor.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="teal">{doctor.specialization}</Badge>
                  <Link
                    href={`/doctors/${doctor._id}`}
                    className="inline-flex cursor-pointer items-baseline gap-1 text-slate-700 hover:text-teal-700"
                  >
                    <span className="text-xs font-semibold">{doctor.patientCount ?? 0}</span>
                    <span className="text-xs text-slate-400">
                      patient{doctor.patientCount === 1 ? "" : "s"}
                    </span>
                  </Link>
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
              <Link
                href={`/doctors/${doctor._id}`}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-700"
              >
                <Eye className="h-4 w-4" />
                View patients
              </Link>
              <Button variant="ghost" size="sm" onClick={() => onEdit(doctor)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button variant="ghost-danger" size="sm" onClick={() => onDelete(doctor)}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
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
              <tr key={doctor._id} className="transition hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={doctor.name} />
                    <div className="min-w-0">
                      <Link
                        href={`/doctors/${doctor._id}`}
                        className="block cursor-pointer truncate font-medium text-slate-900 hover:text-teal-700"
                      >
                        {doctor.name}
                      </Link>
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
                  <Link
                    href={`/doctors/${doctor._id}`}
                    className="inline-flex cursor-pointer items-baseline gap-1.5 text-slate-700 hover:text-teal-700"
                  >
                    <span className="text-sm font-semibold">{doctor.patientCount ?? 0}</span>
                    <span className="text-xs text-slate-400">
                      patient{doctor.patientCount === 1 ? "" : "s"}
                    </span>
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                  {formatDate(doctor.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      href={`/doctors/${doctor._id}`}
                      title="View patients"
                      aria-label={`View patients of ${doctor.name}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(doctor)}
                      title="Edit doctor"
                      aria-label={`Edit ${doctor.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost-danger"
                      size="icon-sm"
                      onClick={() => onDelete(doctor)}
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
