import { CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

export default function SchedulingPage({
  title,
}: {
  title: "Calendar" | "Appointments";
}) {
  return (
    <section className="rounded-2xl border bg-white p-6 sm:p-8">
      <span className="mb-4 grid size-11 place-items-center rounded-xl bg-indigo-50 text-brand">
        <CalendarDays className="size-5" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">
        Scheduling tools are coming in the next update.
      </p>
      <div className="mt-6 flex flex-wrap gap-4 text-sm font-medium text-brand">
        <Link to="/customers" className="hover:underline">
          View customers
        </Link>
        <Link to="/staff" className="hover:underline">
          View staff
        </Link>
      </div>
    </section>
  );
}
