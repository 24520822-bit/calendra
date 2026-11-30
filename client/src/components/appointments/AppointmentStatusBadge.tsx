import { STATUS_LABEL, STATUS_STYLE } from "@/constants/appointment-status";
import type { AppointmentStatus } from "@/models/appointment.model";

export default function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[status].badge}`}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
