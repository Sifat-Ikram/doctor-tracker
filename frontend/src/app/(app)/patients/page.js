"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Plus, RefreshCw, Users } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { TableSkeleton } from "@/components/ui/Skeleton";
import PatientFilters, { EMPTY_PATIENT_FILTERS } from "@/components/patients/PatientFilters";
import PatientTable from "@/components/patients/PatientTable";
import PatientFormModal from "@/components/patients/PatientFormModal";
import { useToast } from "@/components/providers/ToastProvider";
import { useDebounce } from "@/hooks/useDebounce";
import { useCreatePatient, useDeletePatient, usePatients, useUpdatePatient } from "@/hooks/usePatients";
import { useDoctorsMeta } from "@/hooks/useDoctors";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { getErrorMessage } from "@/lib/api";

export default function PatientsPage() {
  const toast = useToast();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput, 350);
  const [filters, setFilters] = useState(EMPTY_PATIENT_FILTERS);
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

  const { data, isLoading, isError, error, isFetching, refetch } = usePatients(params);
  const { data: meta } = useDoctorsMeta();
  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();
  const deletePatient = useDeletePatient();

  const patients = data?.data || [];
  const pagination = data?.pagination;
  const hasQuery =
    Boolean(search) ||
    Boolean(filters.condition) ||
    Boolean(filters.status) ||
    Boolean(filters.gender) ||
    Boolean(filters.doctor) ||
    Boolean(filters.from) ||
    Boolean(filters.to);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(patient) {
    setEditing(patient);
    setFormOpen(true);
  }

  function clearAll() {
    setSearchInput("");
    setFilters(EMPTY_PATIENT_FILTERS);
    setPage(1);
  }

  async function handleSubmit(payload) {
    if (editing) {
      await updatePatient.mutateAsync({ id: editing._id, payload });
      toast.success("Patient updated successfully");
    } else {
      await createPatient.mutateAsync(payload);
      toast.success("Patient created successfully");
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const result = await deletePatient.mutateAsync(deleting._id);
      toast.success(result.message || "Patient deleted successfully");
      if (patients.length === 1 && page > 1) setPage((current) => current - 1);
      setDeleting(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients"
        description="View, search and manage every patient record."
        actions={
          <>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => refetch()}
              title="Refresh"
              aria-label="Refresh patients"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add patient
            </Button>
          </>
        }
      />

      <PatientFilters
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
            title="Could not load patients"
            description={getErrorMessage(error)}
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        ) : patients.length === 0 ? (
          <EmptyState
            icon={Users}
            title={hasQuery ? "No patients match your filters" : "No patients yet"}
            description={
              hasQuery
                ? "Try a different search or clear the filters."
                : "Add a patient and assign them to a doctor."
            }
            action={
              hasQuery ? (
                <Button variant="secondary" onClick={clearAll}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  Add patient
                </Button>
              )
            }
          />
        ) : (
          <>
            <PatientTable patients={patients} onEdit={openEdit} onDelete={setDeleting} />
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
        <PatientFormModal
          open
          onClose={() => setFormOpen(false)}
          patient={editing}
          meta={meta}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => {
          if (!deletePatient.isPending) setDeleting(null);
        }}
        onConfirm={handleDelete}
        loading={deletePatient.isPending}
        title="Delete patient"
        confirmLabel="Delete patient"
        message={deleting ? `${deleting.name} will be permanently deleted from the database.` : ""}
      />
    </div>
  );
}
