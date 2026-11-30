import { CalendarDays } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/DirectoryState";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStaff } from "@/hooks/useStaff";
import type { Appointment } from "@/models/appointment.model";
import { getApiErrorMessage } from "@/services/api";
import {
  businessDate,
  formatAppointmentTime,
  formatBusinessTime,
} from "@/utils/appointment-time";
import AppointmentStatusBadge from "./AppointmentStatusBadge";

export default function AppointmentList({
  appointments,
  pending,
  error,
  retry,
  onOpen,
  emptyText,
}: {
  appointments: Appointment[];
  pending: boolean;
  error: unknown;
  retry: () => void;
  onOpen: (id: number) => void;
  emptyText: string;
}) {
  const staff = useStaff();
  const staffNames = new Map(
    staff.data?.map((member) => [member.id, member.name]),
  );

  if (pending) return <LoadingState label="Loading appointments…" />;
  if (error)
    return (
      <ErrorState
        message={getApiErrorMessage(error, "Unable to load appointments.")}
        retry={retry}
      />
    );
  if (appointments.length === 0)
    return (
      <EmptyState
        icon={CalendarDays}
        title="No appointments"
        description={emptyText}
      />
    );

  return (
    <Table>
      <TableHeader className="bg-slate-50">
        <TableRow>
          <TableHead className="px-4">Appointment</TableHead>
          <TableHead className="hidden px-4 md:table-cell">Time</TableHead>
          <TableHead className="hidden px-4 md:table-cell">Staff</TableHead>
          <TableHead className="px-4">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.map((appointment) => {
          const staffName =
            staffNames.get(appointment.staffId) ??
            `Staff #${appointment.staffId}`;
          const end =
            businessDate(appointment.startTime) ===
            businessDate(appointment.endTime)
              ? formatBusinessTime(appointment.endTime)
              : formatAppointmentTime(appointment.endTime);
          const time = `${formatAppointmentTime(appointment.startTime)} – ${end}`;
          return (
            <TableRow key={appointment.id}>
              <TableCell className="px-4 py-3 whitespace-normal">
                <button
                  type="button"
                  className="rounded text-left font-medium wrap-anywhere hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
                  onClick={() => onOpen(appointment.id)}
                >
                  {appointment.title}
                </button>
                <span className="mt-1 block text-xs wrap-anywhere text-slate-600 md:hidden">
                  {time} · {staffName}
                </span>
              </TableCell>
              <TableCell className="hidden px-4 whitespace-normal text-slate-600 md:table-cell">
                {time}
              </TableCell>
              <TableCell className="hidden px-4 wrap-anywhere whitespace-normal text-slate-600 md:table-cell">
                {staffName}
              </TableCell>
              <TableCell className="px-4">
                <AppointmentStatusBadge status={appointment.status} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
