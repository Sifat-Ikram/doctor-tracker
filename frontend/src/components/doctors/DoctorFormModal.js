"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import Combobox from "@/components/ui/Combobox";
import { mergeSpecializations } from "@/constants";
import { useAddSpecialization } from "@/hooks/useDoctors";
import { getErrorMessage, getFieldErrors } from "@/lib/api";

const EMPTY = { name: "", specialization: "", hospital: "", phone: "", email: "" };

export default function DoctorFormModal({ open, onClose, doctor = null, meta, onSubmit }) {
  const isEdit = Boolean(doctor);
  // The parent mounts this modal only while it is open, so the form starts fresh each time.
  const [values, setValues] = useState(() =>
    doctor
      ? {
          name: doctor.name || "",
          specialization: doctor.specialization || "",
          hospital: doctor.hospital || "",
          phone: doctor.phone || "",
          email: doctor.email || "",
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const addSpecialization = useAddSpecialization();

  // Fixed common list plus every value saved in the database.
  const specializationOptions = mergeSpecializations(meta?.specializations || []);

  const setField = (field) => (event) => {
    const { value } = event.target;
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const setValue = (field) => (value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function handleAddSpecialization(name) {
    setFormError("");
    try {
      await addSpecialization.mutateAsync(name);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const nextErrors = {};
    if (!values.name.trim()) nextErrors.name = "Name is required";
    if (!values.specialization.trim()) nextErrors.specialization = "Specialization is required";
    if (!values.hospital.trim()) nextErrors.hospital = "Hospital is required";
    if (!values.phone.trim()) nextErrors.phone = "Phone is required";
    if (!values.email.trim()) nextErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        specialization: values.specialization.trim(),
        hospital: values.hospital.trim(),
        phone: values.phone.trim(),
        email: values.email.trim().toLowerCase(),
      });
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
      title={isEdit ? "Edit doctor" : "Add doctor"}
      description={isEdit ? "Update the doctor's profile details." : "Create a new doctor profile."}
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
          <Field label="Full name" htmlFor="doctor-name" error={errors.name} required>
            <Input
              id="doctor-name"
              value={values.name}
              onChange={setField("name")}
              placeholder="Dr. Sarah Chen"
              maxLength={100}
              disabled={submitting}
              error={Boolean(errors.name)}
            />
          </Field>

          <Field
            label="Specialization"
            htmlFor="doctor-specialization"
            error={errors.specialization}
            hint="Choose from the list or type a new one to add it."
            required
          >
            <Combobox
              id="doctor-specialization"
              value={values.specialization}
              onChange={setValue("specialization")}
              options={specializationOptions}
              onAdd={handleAddSpecialization}
              placeholder="Select or add specialization"
              maxLength={100}
              disabled={submitting}
              error={Boolean(errors.specialization)}
            />
          </Field>

          <Field label="Hospital" htmlFor="doctor-hospital" error={errors.hospital} required className="sm:col-span-2">
            <Input
              id="doctor-hospital"
              list="doctor-hospital-options"
              value={values.hospital}
              onChange={setField("hospital")}
              placeholder="City General Hospital"
              maxLength={150}
              disabled={submitting}
              error={Boolean(errors.hospital)}
            />
            <datalist id="doctor-hospital-options">
              {(meta?.hospitals || []).map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </Field>

          <Field label="Phone" htmlFor="doctor-phone" error={errors.phone} required>
            <Input
              id="doctor-phone"
              type="tel"
              value={values.phone}
              onChange={setField("phone")}
              placeholder="+1 555 010 2030"
              maxLength={25}
              disabled={submitting}
              error={Boolean(errors.phone)}
            />
          </Field>

          <Field label="Email" htmlFor="doctor-email" error={errors.email} required>
            <Input
              id="doctor-email"
              type="email"
              value={values.email}
              onChange={setField("email")}
              placeholder="sarah.chen@hospital.com"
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
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Create doctor"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
