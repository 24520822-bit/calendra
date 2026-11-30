import { useEffect, useRef, useState } from "react";
import FullCalendar, {
  type CalendarRef,
  type DatesSetInfo,
} from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import themePlugin from "@fullcalendar/react/themes/monarch";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/monarch/theme.css";
import "@fullcalendar/react/themes/monarch/palettes/purple.css";

import { ErrorState } from "@/components/common/DirectoryState";
import { APP_TIMEZONE } from "@/constants/app.constants";
import { useAppointments } from "@/hooks/useAppointments";
import type { AppointmentFilters } from "@/models/appointment.model";
import { getApiErrorMessage } from "@/services/api";
import { businessDate } from "@/utils/appointment-time";
import { STATUS_LABEL, STATUS_STYLE } from "@/constants/appointment-status";

const plugins = [themePlugin, dayGridPlugin, interactionPlugin];

export default function MonthCalendar({
  date,
  filters,
  onDate,
  onMonth,
  onOpen,
}: {
  date: string;
  filters: AppointmentFilters;
  onDate: (date: string) => void;
  onMonth: (firstDay: string) => void;
  onOpen: (id: number) => void;
}) {
  const ref = useRef<CalendarRef>(null);
  const [initialDate] = useState(date);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const month = useAppointments(range ? { ...filters, ...range } : null);

  useEffect(() => {
    const calendar = ref.current?.getApi();
    if (
      calendar &&
      businessDate(calendar.getDate()).slice(0, 7) !== date.slice(0, 7)
    ) {
      calendar.gotoDate(date);
    }
  }, [date]);

  function setVisibleRange(info: DatesSetInfo) {
    const from = info.startStr.slice(0, 10);
    const to = info.endStr.slice(0, 10);
    setRange((previous) =>
      previous?.from === from && previous.to === to ? previous : { from, to },
    );
    onMonth(businessDate(info.view.currentStart));
  }

  return (
    <section
      aria-label="Month calendar"
      className="schedule-month overflow-hidden rounded-2xl border bg-white px-2 py-3 sm:p-4"
    >
      {month.isError && (
        <ErrorState
          message={getApiErrorMessage(
            month.error,
            "Unable to load the calendar.",
          )}
          retry={() => {
            void month.refetch();
          }}
        />
      )}
      <FullCalendar
        ref={ref}
        plugins={plugins}
        timeZone={APP_TIMEZONE}
        initialView="dayGridMonth"
        initialDate={initialDate}
        headerToolbar={{ start: "title", end: "today prev,next" }}
        height="auto"
        firstDay={1}
        fixedWeekCount={false}
        dayMaxEvents={2}
        eventDisplay="block"
        eventInteractive
        displayEventTime={false}
        navLinks
        navLinkDayClick={(clicked) => onDate(businessDate(clicked))}
        datesSet={setVisibleRange}
        dateClick={({ dateStr }) => onDate(dateStr.slice(0, 10))}
        dayCellClass={({ date: cell }) =>
          businessDate(cell) === date ? "schedule-day-selected" : ""
        }
        eventClick={({ event }) => onOpen(Number(event.id))}
        events={(month.data ?? []).map((item) => ({
          id: String(item.id),
          title: `${item.title} · ${STATUS_LABEL[item.status]}`,
          start: item.startTime,
          end: item.endTime,
          backgroundColor: STATUS_STYLE[item.status].background,
          borderColor: STATUS_STYLE[item.status].background,
          textColor: STATUS_STYLE[item.status].text,
        }))}
      />
      {month.isFetching && (
        <p role="status" className="mt-2 px-2 text-xs text-slate-600">
          Loading calendar appointments…
        </p>
      )}
    </section>
  );
}
