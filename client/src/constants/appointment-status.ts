import type { AppointmentStatus } from "@/models/appointment.model";

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const STATUS_STYLE: Record<
  AppointmentStatus,
  { badge: string; background: string; text: string }
> = {
  pending: {
    badge: "bg-amber-100 text-amber-900",
    background: "#fef3c7",
    text: "#78350f",
  },
  confirmed: {
    badge: "bg-blue-100 text-blue-900",
    background: "#dbeafe",
    text: "#1e3a8a",
  },
  completed: {
    badge: "bg-emerald-100 text-emerald-900",
    background: "#d1fae5",
    text: "#064e3b",
  },
  cancelled: {
    badge: "bg-rose-100 text-rose-900",
    background: "#ffe4e6",
    text: "#881337",
  },
};
