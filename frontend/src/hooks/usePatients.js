"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { cleanParams } from "@/lib/utils";

function useInvalidateRelated() {
  const queryClient = useQueryClient();
  return () => {
    ["doctors", "doctor", "patients", "dashboard"].forEach((key) => {
      queryClient.invalidateQueries({ queryKey: [key] });
    });
  };
}

export function usePatients(params) {
  const cleaned = cleanParams(params);
  return useQuery({
    queryKey: ["patients", "list", cleaned],
    queryFn: async () => (await api.get("/patients", { params: cleaned })).data,
    placeholderData: keepPreviousData,
  });
}

export function useCreatePatient() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/patients", payload)).data,
    onSuccess: invalidate,
  });
}

export function useUpdatePatient() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async ({ id, payload }) => (await api.put(`/patients/${id}`, payload)).data,
    onSuccess: invalidate,
  });
}

export function useDeletePatient() {
  const invalidate = useInvalidateRelated();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/patients/${id}`)).data,
    onSuccess: invalidate,
  });
}
