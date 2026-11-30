import type { ApiResponse } from "@/models/api.model";
import type {
  Appointment,
  AppointmentInput,
  AppointmentQuery,
  AppointmentStatus,
} from "@/models/appointment.model";
import { api } from "./api";

export async function listAppointments(
  params: AppointmentQuery,
  signal: AbortSignal,
) {
  const { data } = await api.get<ApiResponse<Appointment[]>>("/appointments", {
    params,
    signal,
  });
  return data.data;
}

export async function getAppointment(id: number, signal: AbortSignal) {
  const { data } = await api.get<ApiResponse<Appointment>>(
    `/appointments/${id}`,
    { signal },
  );
  return data.data;
}

export async function getCustomerAppointments(id: number, signal: AbortSignal) {
  const { data } = await api.get<ApiResponse<Appointment[]>>(
    `/customers/${id}/appointments`,
    { signal },
  );
  return data.data;
}

export async function createAppointment(input: AppointmentInput) {
  const { data } = await api.post<ApiResponse<Appointment>>(
    "/appointments",
    input,
  );
  return data.data;
}

export async function updateAppointment(id: number, input: AppointmentInput) {
  const { data } = await api.put<ApiResponse<Appointment>>(
    `/appointments/${id}`,
    input,
  );
  return data.data;
}

export async function changeAppointmentStatus(
  id: number,
  status: AppointmentStatus,
) {
  const url = `/appointments/${id}`;
  const { data } =
    status === "cancelled"
      ? await api.delete<ApiResponse<Appointment>>(url)
      : await api.patch<ApiResponse<Appointment>>(`${url}/status`, { status });
  return data.data;
}
