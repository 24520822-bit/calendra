export const APPOINTMENT_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface AppointmentInput {
  customerId: number;
  staffId: number;
  title: string;
  startTime: string;
  endTime: string;
  note: string | null;
}

export interface Appointment extends AppointmentInput {
  id: number;
  status: AppointmentStatus;
}

export interface AppointmentFilters {
  staffId?: number;
  status?: AppointmentStatus;
}

export interface AppointmentQuery extends AppointmentFilters {
  date?: string;
  from?: string;
  to?: string;
}
