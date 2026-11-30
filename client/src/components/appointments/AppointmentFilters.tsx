import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  APPOINTMENT_STATUSES,
  type AppointmentFilters as Filters,
} from "@/models/appointment.model";
import type { Contact } from "@/models/contact.model";
import { STATUS_LABEL } from "@/constants/appointment-status";

export default function AppointmentFilters({
  date,
  filters,
  staff,
  onDate,
  onFilters,
}: {
  date: string;
  filters: Filters;
  staff: Contact[];
  onDate: (date: string) => void;
  onFilters: (filters: Filters) => void;
}) {
  return (
    <div className="grid gap-3 rounded-2xl border bg-white p-4 sm:grid-cols-3 sm:gap-4 sm:px-5">
      <div className="space-y-1.5">
        <Label htmlFor="schedule-date">Date</Label>
        <Input
          className="h-10 min-w-0"
          id="schedule-date"
          type="date"
          min="0001-01-01"
          max="9999-12-31"
          value={date}
          onChange={(event) => {
            const { value, validity } = event.currentTarget;
            if (value && validity.valid) onDate(value);
          }}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="schedule-staff">Staff</Label>
        <select
          className="schedule-select"
          id="schedule-staff"
          value={filters.staffId ?? ""}
          onChange={(event) =>
            onFilters({
              ...filters,
              staffId: event.target.value
                ? Number(event.target.value)
                : undefined,
            })
          }
        >
          <option value="">All staff</option>
          {staff.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="schedule-status">Status</Label>
        <select
          className="schedule-select"
          id="schedule-status"
          value={filters.status ?? ""}
          onChange={(event) => {
            const status = APPOINTMENT_STATUSES.find(
              (value) => value === event.target.value,
            );
            onFilters({ ...filters, status });
          }}
        >
          <option value="">All statuses</option>
          {APPOINTMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
