"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarDays,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { Skeleton, TableSkeleton } from "@/components/ui/Skeleton";
import DoctorFormModal from "@/components/doctors/DoctorFormModal";
import PatientFilters, { EMPTY_PATIENT_FILTERS } from "@/components/patients/PatientFilters";
import PatientFormModal from "@/components/patients/PatientFormModal";
import PatientTable from "@/components/patients/PatientTable";
import { useToast } from "@/components/providers/ToastProvider";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useAddDoctorPatient,
  useDeleteDoctor,
  useDoctor,
  useDoctorPatients,
  useDoctorsMeta,
  useUpdateDoctor,
} from "@/hooks/useDoctors";
import { useDeletePatient, useUpdatePatient } from "@/hooks/usePatients";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { getErrorMessage } from "@/lib/api";
import { formatDate, formatNumber } from "@/lib/utils";

export default function DoctorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();

  const {
    data: doctor,
    isLoading: doctorLoading,
    isError: doctorIsError,
    error: doctorError,
    isFetching: doctorFetching,
    refetch: refetchDoctor,
  } = useDoctor(id);
  const { data: meta } = useDoctorsMeta();

  // Patient list under this doctor
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 350);
  const [filters, setFilters] = useState(EMPTY_PATIENT_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  // Every filter change resets to page 1.
  function handleSearchChange(value) {
    setSearchInput(value);
    setPage(1);
  }

  function handleFiltersChange(next) {
    setFilters(next);
    setPage(1);
  }

  function handleLimitChange(next) {
    setLimit(next);
    setPage(1);
  }

  const patientParams = useMemo(
    () => ({ page, limit, search, ...filters }),
    [page, limit, search, filters]
  );

  const {
    data: patientsData,
    isLoading: patientsLoading,
    isError: patientsIsError,
    error: patientsError,
    isFetching: patientsFetching,
    refetch: refetchPatients,
  } = useDoctorPatients(id, patientParams);

  // Modals
  const [editDoctorOpen, setEditDoctorOpen] = useState(false);
  const [deleteDoctorOpen, setDeleteDoctorOpen] = useState(false);
  const [patientFormOpen, setPatientFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deletingPatient, setDeletingPatient] = useState(null);

  const updateDoctor = useUpdateDoctor();
  const deleteDoctor = useDeleteDoctor();
  const addPatient = useAddDoctorPatient();
  const updatePatient = useUpdatePatient();
  const deletePatient = useDeletePatient();

  const patients = patientsData?.data || [];
  const pagination = patientsData?.pagination;
  const hasPatientQuery =
    Boolean(search) ||
    Boolean(filters.condition) ||
    Boolean(filters.status) ||
    Boolean(filters.gender) ||
    Boolean(filters.from) ||
    Boolean(filters.to);

  function clearPatientFilters() {
    setSearchInput("");
    setFilters(EMPTY_PATIENT_FILTERS);
    setPage(1);
  }

  function openAddPatient() {
    setEditingPatient(null);
    setPatientFormOpen(true);
  }

  function openEditPatient(patient) {
    setEditingPatient(patient);
    setPatientFormOpen(true);
  }

  async function handleDoctorUpdate(payload) {
    await updateDoctor.mutateAsync({ id, payload });
    toast.success("Doctor updated successfully");
  }

  async function handleDoctorDelete() {
    try {
      const result = await deleteDoctor.mutateAsync(id);
      toast.success(result.message || "Doctor deleted successfully");
      router.replace("/doctors");
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleteDoctorOpen(false);
    }
  }

  async function handlePatientSubmit(payload) {
    if (editingPatient) {
      await updatePatient.mutateAsync({ id: editingPatient._id, payload });
      toast.success("Patient updated successfully");
    } else {
      await addPatient.mutateAsync({ doctorId: id, payload });
      toast.success("Patient added successfully");
    }
  }

  async function handlePatientDelete() {
    if (!deletingPatient) return;
    try {
      const result = await deletePatient.mutateAsync(deletingPatient._id);
      toast.success(result.message || "Patient deleted successfully");
      if (patients.length === 1 && page > 1) setPage((current) => current - 1);
      setDeletingPatient(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  if (doctorLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-4 w-24" />
        <Card className="p-6">
          <div className="flex items-start gap-4">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-full max-w-lg" />
              <Skeleton className="h-4 w-72" />
            </div>
          </div>
        </Card>
        <Card>
          <TableSkeleton rows={5} cols={5} />
        </Card>
      </div>
    );
  }

  if (doctorIsError || !doctor) {
    return (
      <Card>
        <EmptyState
          icon={AlertTriangle}
          title="Could not load this doctor"
          description={getErrorMessage(doctorError)}
          action={
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => refetchDoctor()}>
                Try again
              </Button>
              <Link
                href="/doctors"
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Back to doctors
              </Link>
            </div>
          }
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/doctors"
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to doctors
      </Link>

      <PageHeader
        eyebrow="Doctor profile"
        title={doctor.name}
        description={`${doctor.specialization} · ${doctor.hospital}`}
        actions={
          <>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => refetchDoctor()}
              title="Refresh"
              aria-label="Refresh doctor"
            >
              <RefreshCw className={`h-4 w-4 ${doctorFetching ? "animate-spin" : ""}`} />
            </Button>
            <Button variant="secondary" onClick={() => setEditDoctorOpen(true)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="danger-soft" onClick={() => setDeleteDoctorOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
      />

      {/* Profile summary */}
      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-teal-400 to-emerald-400" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <Avatar name={doctor.name} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-slate-900">{doctor.name}</h2>
                  <Badge tone="teal">{doctor.specialization}</Badge>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    {doctor.hospital}
                  </span>
                  <a
                    href={`mailto:${doctor.email}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 break-all transition hover:text-teal-700"
                  >
                    <Mail className="h-4 w-4 text-slate-400" />
                    {doctor.email}
                  </a>
                  <a
                    href={`tel:${doctor.phone}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-teal-700"
                  >
                    <Phone className="h-4 w-4 text-slate-400" />
                    {doctor.phone}
                  </a>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4 text-slate-400" />
                    Added {formatDate(doctor.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:w-72">
              <div className="rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium text-slate-500">Total patients</p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
                  {formatNumber(doctor.patientCount)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/70 px-4 py-3">
                <p className="text-xs font-medium text-emerald-700">Active patients</p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-emerald-800">
                  {formatNumber(doctor.activePatientCount)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Patients */}
      <section className="space-y-4" aria-label="Doctor patients">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Users className="h-5 w-5 text-teal-600" />
              Patients
              {pagination ? (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {formatNumber(pagination.total)}
                </span>
              ) : null}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Patients assigned to {doctor.name}. Add new patients or remove them from this list.
            </p>
          </div>
          <Button onClick={openAddPatient} className="w-full sm:w-auto">
            <UserPlus className="h-4 w-4" />
            Add patient
          </Button>
        </div>

        <PatientFilters
          search={searchInput}
          onSearchChange={handleSearchChange}
          filters={filters}
          onChange={handleFiltersChange}
          meta={meta}
          onClear={clearPatientFilters}
          showDoctor={false}
        />

        <Card>
          {patientsLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : patientsIsError ? (
            <EmptyState
              icon={AlertTriangle}
              title="Could not load patients"
              description={getErrorMessage(patientsError)}
              action={
                <Button variant="secondary" onClick={() => refetchPatients()}>
                  Try again
                </Button>
              }
            />
          ) : patients.length === 0 ? (
            <EmptyState
              icon={Users}
              title={hasPatientQuery ? "No patients match your filters" : "No patients yet"}
              description={
                hasPatientQuery
                  ? "Try a different search or clear the filters."
                  : `Add the first patient under ${doctor.name}.`
              }
              action={
                hasPatientQuery ? (
                  <Button variant="secondary" onClick={clearPatientFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button onClick={openAddPatient}>
                    <UserPlus className="h-4 w-4" />
                    Add patient
                  </Button>
                )
              }
            />
          ) : (
            <>
              <PatientTable
                patients={patients}
                onEdit={openEditPatient}
                onDelete={setDeletingPatient}
                showDoctor={false}
                editLabel="Edit patient"
              />
              <Pagination
                pagination={pagination}
                onPageChange={setPage}
                onLimitChange={handleLimitChange}
                disabled={patientsFetching}
              />
            </>
          )}
        </Card>
      </section>

      {/* Modals: mounted only while open, so each form starts fresh */}
      {editDoctorOpen && (
        <DoctorFormModal
          open
          onClose={() => setEditDoctorOpen(false)}
          doctor={doctor}
          meta={meta}
          onSubmit={handleDoctorUpdate}
        />
      )}

      {patientFormOpen && (
        <PatientFormModal
          open
          onClose={() => setPatientFormOpen(false)}
          patient={editingPatient}
          meta={meta}
          lockDoctor={!editingPatient}
          lockedDoctorName={doctor.name}
          onSubmit={handlePatientSubmit}
        />
      )}

      <ConfirmDialog
        open={deleteDoctorOpen}
        onClose={() => {
          if (!deleteDoctor.isPending) setDeleteDoctorOpen(false);
        }}
        onConfirm={handleDoctorDelete}
        loading={deleteDoctor.isPending}
        title="Delete doctor"
        confirmLabel="Delete doctor"
        message={
          doctor.patientCount
            ? `${doctor.name} will be permanently deleted. Their ${doctor.patientCount} patient(s) will stay in the database, become unassigned and be marked as Cancelled.`
            : `${doctor.name} will be permanently deleted.`
        }
      />

      <ConfirmDialog
        open={Boolean(deletingPatient)}
        onClose={() => {
          if (!deletePatient.isPending) setDeletingPatient(null);
        }}
        onConfirm={handlePatientDelete}
        loading={deletePatient.isPending}
        title="Delete patient"
        confirmLabel="Delete patient"
        message={
          deletingPatient
            ? `${deletingPatient.name} will be permanently deleted from the database.`
            : ""
        }
      />
    </div>
  );
}
