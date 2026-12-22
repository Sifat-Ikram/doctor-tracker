"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { GENDERS, PATIENT_CONDITIONS } from "@/constants";
import { getErrorMessage, getFieldErrors } from "@/lib/api";

const EMPTY = {
  name: "",
  age: "",
  gender: "",
  phone: "",
  email: "",
  condition: "",
  doctor: "",
};

export default function PatientFormModal({
  open,
  onClose,
  patient = null,
  meta,
  lockDoctor = false,
  lockedDoctorName = "",
  onSubmit,
}) {
  const isEdit = Boolean(patient);
  // The parent mounts this modal only while it is open, so the form starts fresh each time.
  const [values, setValues] = useState(() =>
    patient
      ? {
          name: patient.name || "",
          age: patient.age ?? "",
          gender: patient.gender || "",
          phone: patient.phone || "",
          email: patient.email || "",
          condition: patient.condition || "",
          doctor: patient.doctor?._id || patient.doctor || "",
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const setField = (field) => (event) => {
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const setValue = (field) => (value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = "Patient name is required";
    const age = Number(values.age);
    if (values.age === "" || !Number.isInteger(age) || age < 0 || age > 120) {
      nextErrors.age = "Age must be a whole number between 0 and 120";
    }
    if (!values.gender) nextErrors.gender = "Gender is required";
    if (!values.condition) nextErrors.condition = "Condition is required";
    if (!values.phone.trim()) nextErrors.phone = "Phone is required";
    if (!values.email.trim()) nextErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }
    if (!lockDoctor && !isEdit && !values.doctor) nextErrors.doctor = "Please select a doctor";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      name: values.name.trim(),
      age,
      gender: values.gender,
      phone: values.phone.trim(),
      email: values.email.trim().toLowerCase(),
      condition: values.condition,
    };
    if (!lockDoctor) payload.doctor = values.doctor || null;

    setSubmitting(true);
    try {
      await onSubmit(payload);
      onClose();
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={submitting ? () => {} : onClose}
      title={isEdit ? "Edit patient" : "Add patient"}
      description={
        isEdit
          ? "Update the patient record. Saving with a doctor sets the status to Active."
          : "Create a new patient record."
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Patient name" htmlFor="patient-name" error={errors.name} required>
            <Input
              id="patient-name"
              value={values.name}
              onChange={setField("name")}
              placeholder="Aarav Sharma"
              maxLength={100}
              disabled={submitting}
              error={Boolean(errors.name)}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Age" htmlFor="patient-age" error={errors.age} required>
              <Input
                id="patient-age"
                type="number"
                inputMode="numeric"
                min={0}
                max={120}
                value={values.age}
                onChange={setField("age")}
                placeholder="34"
                disabled={submitting}
                error={Boolean(errors.age)}
              />
            </Field>
            <Field label="Gender" htmlFor="patient-gender" error={errors.gender} required>
              <Select
                id="patient-gender"
                value={values.gender}
                onChange={setValue("gender")}
                disabled={submitting}
                error={Boolean(errors.gender)}
                options={[
                  { value: "", label: "Select" },
                  ...GENDERS.map((item) => ({ value: item, label: item })),
                ]}
              />
            </Field>
          </div>

          <Field label="Condition" htmlFor="patient-condition" error={errors.condition} required>
            <Select
              id="patient-condition"
              value={values.condition}
              onChange={setValue("condition")}
              disabled={submitting}
              error={Boolean(errors.condition)}
              options={[
                { value: "", label: "Select condition" },
                ...PATIENT_CONDITIONS.map((item) => ({ value: item, label: item })),
              ]}
            />
          </Field>

          {lockDoctor ? (
            <Field label="Doctor" htmlFor="patient-doctor-locked">
              <Input id="patient-doctor-locked" value={lockedDoctorName} readOnly disabled />
            </Field>
          ) : (
            <Field
              label="Doctor"
              htmlFor="patient-doctor"
              error={errors.doctor}
              required={!isEdit}
              hint={isEdit ? "Leave empty to unassign the patient (status becomes Cancelled)." : undefined}
            >
              <Select
                id="patient-doctor"
                value={values.doctor}
                onChange={setValue("doctor")}
                disabled={submitting}
                error={Boolean(errors.doctor)}
                options={[
                  { value: "", label: isEdit ? "No doctor (Cancelled)" : "Select a doctor" },
                  ...(meta?.doctors || []).map((doctor) => ({
                    value: doctor._id,
                    label: `${doctor.name} — ${doctor.specialization}`,
                  })),
                ]}
              />
            </Field>
          )}

          <Field label="Phone" htmlFor="patient-phone" error={errors.phone} required>
            <Input
              id="patient-phone"
              type="tel"
              value={values.phone}
              onChange={setField("phone")}
              placeholder="+1 555 010 4455"
              maxLength={25}
              disabled={submitting}
              error={Boolean(errors.phone)}
            />
          </Field>

          <Field label="Email" htmlFor="patient-email" error={errors.email} required>
            <Input
              id="patient-email"
              type="email"
              value={values.email}
              onChange={setField("email")}
              placeholder="aarav.sharma@email.com"
              maxLength={150}
              disabled={submitting}
              error={Boolean(errors.email)}
            />
          </Field>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Add patient"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
