import { useState } from "react";

import { useCustomerAppointments } from "@/hooks/useAppointments";
import AppointmentDetails from "./AppointmentDetails";
import AppointmentList from "./AppointmentList";

export default function CustomerAppointmentHistory({
  customerId,
}: {
  customerId: number;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const history = useCustomerAppointments(customerId);

  return (
    <section
      aria-labelledby="customer-appointments"
      className="mt-5 overflow-hidden rounded-2xl border bg-white"
    >
      <header className="border-b px-5 py-4 sm:px-6">
        <h2 id="customer-appointments" className="font-semibold">
          Appointment history
        </h2>
      </header>
      <AppointmentList
        appointments={history.data ?? []}
        pending={history.isPending}
        error={history.error}
        retry={() => {
          void history.refetch();
        }}
        onOpen={setSelected}
        emptyText="This customer has no appointment history."
      />
      {selected !== null && (
        <AppointmentDetails
          key={selected}
          id={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
