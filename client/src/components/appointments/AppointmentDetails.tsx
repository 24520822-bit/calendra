import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { ErrorState, LoadingState } from "@/components/common/DirectoryState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppointment, useAppointmentStatus } from "@/hooks/useAppointments";
import { useCustomer } from "@/hooks/useCustomers";
import { useStaff } from "@/hooks/useStaff";
import type { Appointment } from "@/models/appointment.model";
import { getApiErrorMessage } from "@/services/api";
import { businessDate, formatAppointmentTime } from "@/utils/appointment-time";
import AppointmentForm from "./AppointmentForm";
import AppointmentStatusBadge from "./AppointmentStatusBadge";

export default function AppointmentDetails({
  id,
  onClose,
}: {
  id: number;
  onClose: () => void;
}) {
  const query = useAppointment(id);
  const [editing, setEditing] = useState(false);

  if (query.data && editing) {
    return (
      <AppointmentForm
        date={businessDate(query.data.startTime)}
        appointment={query.data}
        onClose={() => setEditing(false)}
        onSaved={() => setEditing(false)}
      />
    );
  }
  if (query.data)
    return (
      <DetailsDialog
        appointment={query.data}
        onEdit={() => setEditing(true)}
        onClose={onClose}
      />
    );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle>Appointment details</DialogTitle>
          <DialogDescription>
            View the appointment and its current status.
          </DialogDescription>
        </DialogHeader>
        {query.isError ? (
          <ErrorState
            message={getApiErrorMessage(
              query.error,
              "Unable to load the appointment.",
            )}
            retry={() => {
              void query.refetch();
            }}
          />
        ) : (
          <LoadingState label="Loading appointment…" />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DetailsDialog({
  appointment,
  onClose,
  onEdit,
}: {
  appointment: Appointment;
  onClose: () => void;
  onEdit: () => void;
}) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const customer = useCustomer(appointment.customerId);
  const staff = useStaff();
  const update = useAppointmentStatus(appointment.id);
  const member = staff.data?.find(
    (person) => person.id === appointment.staffId,
  );
  const active =
    appointment.status === "pending" || appointment.status === "confirmed";

  function updateStatus(
    status: "confirmed" | "completed" | "cancelled",
    message: string,
  ) {
    update.mutate(status, {
      onSuccess: () => {
        setConfirmCancel(false);
        toast.success(message);
      },
    });
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !update.isPending) onClose();
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-6 sm:max-w-lg"
        showCloseButton={!update.isPending}
      >
        <DialogHeader>
          <DialogTitle className="pr-6 text-lg wrap-anywhere">
            {confirmCancel ? "Cancel appointment?" : appointment.title}
          </DialogTitle>
          <DialogDescription>
            {confirmCancel
              ? "This releases the time slot and keeps the appointment in customer history."
              : "All times are shown in Vietnam time."}
          </DialogDescription>
        </DialogHeader>

        {!confirmCancel && (
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div className="col-span-2">
              <dt className="sr-only">Status</dt>
              <dd>
                <AppointmentStatusBadge status={appointment.status} />
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">Start</dt>
              <dd className="mt-1">
                {formatAppointmentTime(appointment.startTime)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-600">End</dt>
              <dd className="mt-1">
                {formatAppointmentTime(appointment.endTime)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-slate-600">Customer</dt>
              <dd className="mt-1 wrap-anywhere">
                <Link
                  className="text-brand hover:underline"
                  to={`/customers/${appointment.customerId}`}
                  onClick={onClose}
                >
                  {customer.data?.name ?? `Customer #${appointment.customerId}`}
                </Link>
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-slate-600">Staff</dt>
              <dd className="mt-1 wrap-anywhere">
                {member?.name ?? `Staff #${appointment.staffId}`}
              </dd>
            </div>
            {appointment.note && (
              <div className="col-span-2">
                <dt className="text-slate-600">Note</dt>
                <dd className="mt-1 wrap-anywhere whitespace-pre-wrap">
                  {appointment.note}
                </dd>
              </div>
            )}
          </dl>
        )}

        {update.isError && (
          <p
            role="alert"
            className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800"
          >
            {getApiErrorMessage(
              update.error,
              "Unable to change the appointment status.",
            )}
          </p>
        )}

        <DialogFooter className="-mx-6 -mb-6 flex-wrap px-6">
          {confirmCancel ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={update.isPending}
                onClick={() => {
                  update.reset();
                  setConfirmCancel(false);
                }}
              >
                Keep appointment
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={update.isPending}
                onClick={() =>
                  updateStatus("cancelled", "Appointment cancelled")
                }
              >
                {update.isPending ? "Cancelling…" : "Cancel appointment"}
              </Button>
            </>
          ) : active ? (
            <>
              <Button
                type="button"
                variant="destructive"
                disabled={update.isPending}
                onClick={() => {
                  update.reset();
                  setConfirmCancel(true);
                }}
              >
                Cancel appointment
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={update.isPending}
                onClick={onEdit}
              >
                Edit
              </Button>
              <Button
                type="button"
                disabled={update.isPending}
                onClick={() =>
                  appointment.status === "pending"
                    ? updateStatus("confirmed", "Appointment confirmed")
                    : updateStatus("completed", "Appointment completed")
                }
              >
                {update.isPending
                  ? "Saving…"
                  : appointment.status === "pending"
                    ? "Confirm"
                    : "Complete"}
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" onClick={onClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
