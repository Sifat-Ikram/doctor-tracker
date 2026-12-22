"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Plus, RefreshCw, Stethoscope } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeleton";
import DoctorFilters, { EMPTY_DOCTOR_FILTERS } from "@/components/doctors/DoctorFilters";
import DoctorTable from "@/components/doctors/DoctorTable";
import DoctorFormModal from "@/components/doctors/DoctorFormModal";
import { useToast } from "@/components/providers/ToastProvider";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useCreateDoctor,
  useDeleteDoctor,
  useDoctors,
  useDoctorsMeta,
  useUpdateDoctor,
} from "@/hooks/useDoctors";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { getErrorMessage } from "@/lib/api";

export default function DoctorsPage() {
  const toast = useToast();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 350);
  const [filters, setFilters] = useState(EMPTY_DOCTOR_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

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

  const params = useMemo(
    () => ({ page, limit, search, ...filters }),
    [page, limit, search, filters]
  );

  const { data, isLoading, isError, error, isFetching, refetch } = useDoctors(params);
  const { data: meta } = useDoctorsMeta();
  const createDoctor = useCreateDoctor();
  const updateDoctor = useUpdateDoctor();
  const deleteDoctor = useDeleteDoctor();

  const doctors = data?.data || [];
  const pagination = data?.pagination;
  const hasQuery =
    Boolean(search) || Boolean(filters.specialization) || Boolean(filters.hospital) || Boolean(filters.from) || Boolean(filters.to);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(doctor) {
    setEditing(doctor);
    setFormOpen(true);
  }

  function clearAll() {
    setSearchInput("");
    setFilters(EMPTY_DOCTOR_FILTERS);
    setPage(1);
  }

  async function handleSubmit(payload) {
    if (editing) {
      await updateDoctor.mutateAsync({ id: editing._id, payload });
      toast.success("Doctor updated successfully");
    } else {
      await createDoctor.mutateAsync(payload);
      toast.success("Doctor created successfully");
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const result = await deleteDoctor.mutateAsync(deleting._id);
      toast.success(result.message || "Doctor deleted successfully");
      if (doctors.length === 1 && page > 1) setPage((current) => current - 1);
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctors"
        description="Manage doctor profiles, specializations and their patients."
        actions={
          <>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => refetch()}
              title="Refresh"
              aria-label="Refresh doctors"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add doctor
            </Button>
          </>
        }
      />

      <DoctorFilters
        search={searchInput}
        onSearchChange={handleSearchChange}
        filters={filters}
        onChange={handleFiltersChange}
        meta={meta}
        onClear={clearAll}
      />

      <Card>
        {isLoading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : isError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Could not load doctors"
            description={getErrorMessage(error)}
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title={hasQuery ? "No doctors match your filters" : "No doctors yet"}
            description={
              hasQuery
                ? "Try a different search or clear the filters."
                : "Add your first doctor to start assigning patients."
            }
            action={
              hasQuery ? (
                <Button variant="secondary" onClick={clearAll}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  Add doctor
                </Button>
              )
            }
          />
        ) : (
          <>
            <DoctorTable doctors={doctors} onEdit={openEdit} onDelete={setDeleting} />
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
              disabled={isFetching}
            />
          </>
        )}
      </Card>

      {formOpen && (
        <DoctorFormModal
          open
          onClose={() => setFormOpen(false)}
          doctor={editing}
          meta={meta}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => {
          if (!deleteDoctor.isPending) setDeleting(null);
        }}
        onConfirm={handleDelete}
        loading={deleteDoctor.isPending}
        title="Delete doctor"
        confirmLabel="Delete doctor"
        message={
          deleting
            ? `${deleting.name} will be permanently deleted.${
                deleting.patientCount
                  ? ` Their ${deleting.patientCount} patient(s) will stay in the database, become unassigned and be marked as Cancelled.`
                  : ""
              }`
            : ""
        }
      />
    </div>
  );
}
