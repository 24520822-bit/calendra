import { lazy, Suspense, useState } from "react";
import { Plus } from "lucide-react";

import AppointmentDetails from "@/components/appointments/AppointmentDetails";
import AppointmentFilters from "@/components/appointments/AppointmentFilters";
import AppointmentForm from "@/components/appointments/AppointmentForm";
import AppointmentList from "@/components/appointments/AppointmentList";
import DirectoryHeader from "@/components/common/DirectoryHeader";
import { LoadingState } from "@/components/common/DirectoryState";
import { Button } from "@/components/ui/button";
import { useAppointments } from "@/hooks/useAppointments";
import { useStaff } from "@/hooks/useStaff";
import type { AppointmentFilters as Filters } from "@/models/appointment.model";
import { businessDate, formatBusinessDay } from "@/utils/appointment-time";

const MonthCalendar = lazy(
  () => import("@/components/appointments/MonthCalendar"),
);

export default function SchedulePage({ showMonth }: { showMonth: boolean }) {
  const [date, setDate] = useState(businessDate);
  const [filters, setFilters] = useState<Filters>({});
  const [selection, setSelection] = useState<"new" | number | null>(null);
  const staff = useStaff();
  const daily = useAppointments({ ...filters, date });

  function selectMonth(firstDay: string) {
    setDate((current) => {
      if (current.slice(0, 7) === firstDay.slice(0, 7)) return current;
      const today = businessDate();
      return today.slice(0, 7) === firstDay.slice(0, 7) ? today : firstDay;
    });
  }

  return (
    <>
      <DirectoryHeader
        title={showMonth ? "Calendar" : "Appointments"}
        description={
          showMonth
            ? "Select a date to view its appointments. Times shown in Vietnam time."
            : "Manage bookings by date, staff member and status."
        }
        action={
          <Button
            type="button"
            className="h-10 px-4"
            onClick={() => setSelection("new")}
          >
            <Plus aria-hidden="true" /> New appointment
          </Button>
        }
      />
      <div className="space-y-5">
        <AppointmentFilters
          date={date}
          filters={filters}
          staff={staff.data ?? []}
          onDate={setDate}
          onFilters={setFilters}
        />
        {staff.isError && (
          <p role="alert" className="text-sm text-rose-800">
            Unable to load the staff filter.{" "}
            <Button
              type="button"
              variant="link"
              onClick={() => {
                void staff.refetch();
              }}
            >
              Try again
            </Button>
          </p>
        )}
        {showMonth && (
          <Suspense fallback={<LoadingState label="Loading calendar…" />}>
            <MonthCalendar
              date={date}
              filters={filters}
              onDate={setDate}
              onMonth={selectMonth}
              onOpen={setSelection}
            />
          </Suspense>
        )}
        <section
          aria-labelledby="selected-day"
          className="overflow-hidden rounded-2xl border bg-white"
        >
          <header className="flex flex-wrap items-baseline justify-between gap-2 border-b px-4 py-4 sm:px-5">
            <h2 id="selected-day" className="font-semibold">
              {formatBusinessDay(date)}
            </h2>
            <span className="text-xs text-slate-600">
              Vietnam time · UTC+07:00
            </span>
          </header>
          <AppointmentList
            appointments={daily.data ?? []}
            pending={daily.isPending}
            error={daily.error}
            retry={() => {
              void daily.refetch();
            }}
            onOpen={setSelection}
            emptyText="No bookings match this date and filters."
          />
        </section>
      </div>

      {selection === "new" && (
        <AppointmentForm
          date={date}
          staffId={filters.staffId}
          onClose={() => setSelection(null)}
          onSaved={(appointment) => {
            setDate(businessDate(appointment.startTime));
            setSelection(appointment.id);
          }}
        />
      )}
      {typeof selection === "number" && (
        <AppointmentDetails
          key={selection}
          id={selection}
          onClose={() => setSelection(null)}
        />
      )}
    </>
  );
}
