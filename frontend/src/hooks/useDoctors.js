"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { cleanParams } from "@/lib/utils";

// Any change to doctors or patients can affect lists, detail pages and dashboard numbers.
function useInvalidateRelated() {
  const queryClient = useQueryClient();
  return () => {
    ["doctors", "doctor", "patients", "dashboard"].forEach((key) => {
      queryClient.invalidateQueries({ queryKey: [key] });
    });
  };
}

export function useDoctors(params) {
  const cleaned = cleanParams(params);
  return useQuery({
    queryKey: ["doctors", "list", cleaned],
    queryFn: async () => (await api.get("/doctors", { params: cleaned })).data,
    placeholderData: keepPreviousData,
  });
}

export function useDoctorsMeta() {
  return useQuery({
    queryKey: ["doctors", "meta"],
    queryFn: async () => (await api.get("/doctors/meta")).data.data,
    staleTime: 60_000,
  });
}

export function useDoctor(id) {
  return useQuery({
    queryKey: ["doctor", id],
    queryFn: async () => (await api.get(`/doctors/${id}`)).data.data,
    enabled: Boolean(id),
  });
}

export function useDoctorPatients(id, params) {
  const cleaned = cleanParams(params);
  return useQuery({
    queryKey: ["doctor", id, "patients", cleaned],
    queryFn: async () => (await api.get(`/doctors/${id}/patients`, { params: cleaned })).data,
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}

export function useAddSpecialization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name) => (await api.post("/doctors/specializations", { name })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["doctors", "meta"] }),
  });
}

export function useCreateDoctor() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/doctors", payload)).data,
    onSuccess: invalidate,
  });
}

export function useUpdateDoctor() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async ({ id, payload }) => (await api.put(`/doctors/${id}`, payload)).data,
    onSuccess: invalidate,
  });
}

export function useDeleteDoctor() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/doctors/${id}`)).data,
    onSuccess: invalidate,
  });
}

export function useAddDoctorPatient() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async ({ doctorId, payload }) =>
      (await api.post(`/doctors/${doctorId}/patients`, payload)).data,
    onSuccess: invalidate,
  });
}

export function useRemoveDoctorPatient() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async ({ doctorId, patientId }) =>
      (await api.delete(`/doctors/${doctorId}/patients/${patientId}`)).data,
    onSuccess: invalidate,
  });
}
