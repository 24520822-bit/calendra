import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/query-keys";
import type {
  AppointmentInput,
  AppointmentQuery,
  AppointmentStatus,
} from "@/models/appointment.model";
import {
  changeAppointmentStatus,
  createAppointment,
  getAppointment,
  getCustomerAppointments,
  listAppointments,
  updateAppointment,
} from "@/services/appointment.service";

export function useAppointments(filters: AppointmentQuery | null) {
  return useQuery({
    queryKey: [...QUERY_KEYS.appointments, filters],
    queryFn: ({ signal }) => listAppointments(filters ?? {}, signal),
    enabled: filters !== null,
  });
}

export function useAppointment(id: number) {
  return useQuery({
    queryKey: QUERY_KEYS.appointment(id),
    queryFn: ({ signal }) => getAppointment(id, signal),
  });
}

export function useCustomerAppointments(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEYS.customerAppointments, id],
    queryFn: ({ signal }) => getCustomerAppointments(id, signal),
  });
}

export function useSaveAppointment(id?: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: AppointmentInput) =>
      id === undefined
        ? createAppointment(input)
        : updateAppointment(id, input),
    onSuccess: async (appointment) => {
      if (id !== undefined)
        client.setQueryData(QUERY_KEYS.appointment(id), appointment);
      await Promise.all([
        client.invalidateQueries({ queryKey: QUERY_KEYS.appointments }),
        client.invalidateQueries({ queryKey: QUERY_KEYS.customerAppointments }),
      ]);
    },
  });
}

export function useAppointmentStatus(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (status: AppointmentStatus) =>
      changeAppointmentStatus(id, status),
    onSuccess: async (appointment) => {
      client.setQueryData(QUERY_KEYS.appointment(id), appointment);
      await Promise.all([
        client.invalidateQueries({ queryKey: QUERY_KEYS.appointments }),
        client.invalidateQueries({
          queryKey: [
            ...QUERY_KEYS.customerAppointments,
            appointment.customerId,
          ],
        }),
      ]);
    },
  });
}
