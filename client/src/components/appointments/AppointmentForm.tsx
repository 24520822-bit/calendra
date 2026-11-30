import { useId, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSaveAppointment } from "@/hooks/useAppointments";
import { useCustomer, useCustomers } from "@/hooks/useCustomers";
import { useStaff } from "@/hooks/useStaff";
import type { Appointment } from "@/models/appointment.model";
import {
  appointmentFormSchema,
  type AppointmentFormInput,
} from "@/schemas/appointment.schema";
import { getApiErrorMessage } from "@/services/api";
import {
  businessDate,
  businessInputToUtc,
  toBusinessInput,
} from "@/utils/appointment-time";

function formDefaults(
  date: string,
  staffId?: number,
  appointment?: Appointment,
): AppointmentFormInput {
  if (appointment) {
    return {
      customerId: String(appointment.customerId),
      staffId: String(appointment.staffId),
      title: appointment.title,
      note: appointment.note ?? "",
      startTime: toBusinessInput(appointment.startTime),
      endTime: toBusinessInput(appointment.endTime),
    };
  }
  const morning = Date.parse(businessInputToUtc(`${date}T09:00`));
  const nextQuarterHour = (Math.floor(Date.now() / 900_000) + 1) * 900_000;
  const start =
    date === businessDate() ? Math.max(morning, nextQuarterHour) : morning;
  return {
    title: "",
    note: "",
    customerId: "",
    staffId: staffId ? String(staffId) : "",
    startTime: toBusinessInput(new Date(start).toISOString()),
    endTime: toBusinessInput(new Date(start + 3_600_000).toISOString()),
  };
}

export default function AppointmentForm({
  date,
  staffId,
  appointment,
  onClose,
  onSaved,
}: {
  date: string;
  staffId?: number;
  appointment?: Appointment;
  onClose: () => void;
  onSaved: (appointment: Appointment) => void;
}) {
  const id = useId();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [defaults] = useState(() => formDefaults(date, staffId, appointment));
  const customers = useCustomers(search.trim(), page);
  const staff = useStaff();
  const save = useSaveAppointment(appointment?.id);
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AppointmentFormInput>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: defaults,
  });
  const customerValue = useWatch({ control, name: "customerId" });
  const staffValue = useWatch({ control, name: "staffId" });
  const customerId = Number(customerValue);
  const selected = useCustomer(customerId, customerId > 0);
  const choices = customers.data?.data ?? [];
  const selectedChoice =
    customerId && !choices.some((entry) => entry.id === customerId)
      ? customerId
      : null;
  const action = appointment ? "Save changes" : "Create appointment";

  function submit(values: AppointmentFormInput) {
    const startTime =
      appointment && values.startTime === toBusinessInput(appointment.startTime)
        ? appointment.startTime
        : businessInputToUtc(values.startTime);
    const endTime =
      appointment && values.endTime === toBusinessInput(appointment.endTime)
        ? appointment.endTime
        : businessInputToUtc(values.endTime);
    if (!appointment && Date.parse(startTime) < Date.now()) {
      setError("startTime", {
        message: "New appointments cannot start in the past.",
      });
      return;
    }
    save.mutate(
      {
        title: values.title,
        customerId: Number(values.customerId),
        staffId: Number(values.staffId),
        startTime,
        endTime,
        note: values.note || null,
      },
      {
        onSuccess: (booking) => {
          toast.success(
            appointment ? "Appointment updated" : "Appointment created",
          );
          onSaved(booking);
        },
      },
    );
  }

  function fieldError(field: keyof AppointmentFormInput) {
    const message = errors[field]?.message;
    return message ? (
      <p
        id={`${id}-${field}-error`}
        role="alert"
        className="text-xs text-rose-700"
      >
        {message}
      </p>
    ) : null;
  }

  function fieldProps(field: keyof AppointmentFormInput) {
    return {
      id: `${id}-${field}`,
      "aria-invalid": Boolean(errors[field]),
      "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
      ...register(field),
    };
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !save.isPending) onClose();
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-6 sm:max-w-xl"
        showCloseButton={!save.isPending}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {appointment ? "Edit appointment" : "New appointment"}
          </DialogTitle>
          <DialogDescription>
            Enter the schedule in Vietnam time (UTC+07:00).
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            void handleSubmit(submit)(event);
          }}
          noValidate
          className="space-y-4"
        >
          <fieldset disabled={save.isPending} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-title`}>Title</Label>
              <Input className="h-10" required {...fieldProps("title")} />
              {fieldError("title")}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor={`${id}-search`}>Find a customer</Label>
                <Input
                  className="h-10"
                  type="search"
                  placeholder="Name or phone"
                  id={`${id}-search`}
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
                <Label htmlFor={`${id}-customerId`}>Customer</Label>
                <select
                  className="schedule-select"
                  required
                  {...fieldProps("customerId")}
                  value={customerValue}
                >
                  <option value="">
                    {customers.isPending
                      ? "Loading customers…"
                      : "Choose a customer"}
                  </option>
                  {selectedChoice && (
                    <option value={selectedChoice}>
                      {selected.data?.name ?? `Customer #${selectedChoice}`}
                    </option>
                  )}
                  {choices.map((customer) => (
                    <option value={customer.id} key={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
                {fieldError("customerId")}
                {customers.isError && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      void customers.refetch();
                    }}
                  >
                    Retry customers
                  </Button>
                )}
                {customers.data && choices.length === 0 && (
                  <p className="text-xs text-slate-600">
                    {search.trim() ? (
                      "No matching customers."
                    ) : (
                      <>
                        Add a customer in{" "}
                        <Link className="text-brand underline" to="/customers">
                          Customers
                        </Link>
                        .
                      </>
                    )}
                  </p>
                )}
                {customers.data && customers.data.meta.totalPages > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-xs text-slate-600">
                      {page} / {customers.data.meta.totalPages}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={page >= customers.data.meta.totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>

              <div className="min-w-0 space-y-1.5">
                <Label htmlFor={`${id}-staffId`}>Staff member</Label>
                <select
                  className="schedule-select"
                  required
                  {...fieldProps("staffId")}
                  value={staffValue}
                >
                  <option value="">
                    {staff.isPending
                      ? "Loading staff…"
                      : "Choose a staff member"}
                  </option>
                  {(staff.data ?? []).map((member) => (
                    <option value={member.id} key={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
                {fieldError("staffId")}
                {staff.isError && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      void staff.refetch();
                    }}
                  >
                    Retry staff
                  </Button>
                )}
                {staff.data?.length === 0 && (
                  <p className="text-xs text-slate-600">
                    Add a staff member in{" "}
                    <Link className="text-brand underline" to="/staff">
                      Staff
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor={`${id}-startTime`}>Start time</Label>
                <Input
                  className="h-10"
                  type="datetime-local"
                  step="any"
                  required
                  {...fieldProps("startTime")}
                />
                {fieldError("startTime")}
              </div>
              <div className="min-w-0 space-y-1.5">
                <Label htmlFor={`${id}-endTime`}>End time</Label>
                <Input
                  className="h-10"
                  type="datetime-local"
                  step="any"
                  required
                  {...fieldProps("endTime")}
                />
                {fieldError("endTime")}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${id}-note`}>
                Note{" "}
                <span className="font-normal text-slate-500">(optional)</span>
              </Label>
              <Textarea rows={2} {...fieldProps("note")} />
              {fieldError("note")}
            </div>
          </fieldset>
          {save.isError && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800"
            >
              {getApiErrorMessage(
                save.error,
                "Unable to save the appointment.",
              )}
            </p>
          )}
          <DialogFooter className="-mx-6 -mb-6 px-6">
            <Button
              type="button"
              variant="outline"
              disabled={save.isPending}
              onClick={onClose}
            >
              Close
            </Button>
            <Button type="submit" disabled={save.isPending || staff.isPending}>
              {save.isPending ? "Saving…" : action}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
