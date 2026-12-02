import { useState } from "react";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import CustomerAppointmentHistory from "@/components/appointments/CustomerAppointmentHistory";
import { DEMO_ADMIN_NAME } from "@/constants/app.constants";
import { useAuth } from "@/contexts/auth.context";

import ContactAvatar from "@/components/common/ContactAvatar";
import ContactDialog from "@/components/common/ContactDialog";
import DirectoryHeader from "@/components/common/DirectoryHeader";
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
import {
  useCustomer,
  useDeleteCustomer,
  useUpdateCustomer,
} from "@/hooks/useCustomers";
import { getApiErrorMessage } from "@/services/api";

export default function CustomerDetailsPage() {
  const id = useParams().id ?? "";
  const value = Number(id);
  return /^\d+$/.test(id) && value > 0 && value <= 2_147_483_647 ? (
    <CustomerDetails key={value} id={value} />
  ) : (
    <CustomerError message="This customer could not be found." />
  );
}

function BackLink() {
  return (
    <Link
      to="/customers"
      className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" /> Back to customers
    </Link>
  );
}

function CustomerError({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <>
      <BackLink />
      <section className="rounded-2xl border bg-white">
        <ErrorState message={message} retry={retry} />
      </section>
    </>
  );
}

function CustomerDetails({ id }: { id: number }) {
  const canDelete = useAuth().user?.name === DEMO_ADMIN_NAME;
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const navigate = useNavigate();
  const query = useCustomer(id);
  const update = useUpdateCustomer(id);
  const remove = useDeleteCustomer(id);

  function closeDialog() {
    setDialog(null);
    update.reset();
    remove.reset();
  }

  if (query.isPending)
    return (
      <>
        <BackLink />
        <LoadingState label="Loading customer…" />
      </>
    );
  if (query.isError)
    return (
      <CustomerError
        message={getApiErrorMessage(
          query.error,
          "Unable to load the customer.",
        )}
        retry={() => {
          void query.refetch();
        }}
      />
    );

  const customer = query.data;
  return (
    <>
      <BackLink />
      <DirectoryHeader
        title="Customer details"
        description="Manage the customer’s contact information."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-10 bg-white px-3"
              onClick={() => setDialog("edit")}
            >
              <Pencil aria-hidden="true" /> Edit customer
            </Button>
            {canDelete && (
              <Button
                type="button"
                variant="destructive"
                className="h-10 px-3"
                onClick={() => setDialog("delete")}
              >
                <Trash2 aria-hidden="true" /> Delete customer
              </Button>
            )}
          </div>
        }
      />
      <section
        aria-label="Customer information"
        className="overflow-hidden rounded-2xl border bg-white"
      >
        <div className="flex items-center gap-3 border-b px-5 py-5 sm:px-6">
          <ContactAvatar name={customer.name} />
          <h2 className="text-lg font-semibold wrap-anywhere">
            {customer.name}
          </h2>
        </div>
        <dl className="grid gap-6 px-5 py-5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:px-6">
          <div>
            <dt className="mb-2 text-sm font-medium text-slate-600">Phone</dt>
            <dd className="text-sm tabular-nums">{customer.phone}</dd>
          </div>
          <div>
            <dt className="mb-2 text-sm font-medium text-slate-600">Note</dt>
            <dd className="text-sm wrap-anywhere whitespace-pre-wrap">
              {customer.note || "No note added"}
            </dd>
          </div>
        </dl>
      </section>
      <CustomerAppointmentHistory customerId={id} />
      {dialog === "edit" && (
        <ContactDialog
          title="Edit customer"
          description="Update the customer’s contact details."
          submitLabel="Save changes"
          includeNote
          contact={customer}
          pending={update.isPending}
          error={
            update.isError
              ? getApiErrorMessage(
                  update.error,
                  "Unable to update the customer.",
                )
              : null
          }
          onClose={closeDialog}
          onSubmit={({ name, phone, note }) =>
            update.mutate(
              { name, phone, note: note || null },
              {
                onSuccess: () => {
                  closeDialog();
                  toast.success("Customer updated");
                },
              },
            )
          }
        />
      )}
      {canDelete && dialog === "delete" && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !remove.isPending) closeDialog();
          }}
        >
          <DialogContent
            className="bg-white p-6"
            showCloseButton={!remove.isPending}
          >
            <DialogHeader>
              <DialogTitle>Delete customer?</DialogTitle>
              <DialogDescription className="wrap-anywhere">
                This permanently removes {customer.name}. Customers with
                appointment history are protected from deletion.
              </DialogDescription>
            </DialogHeader>
            {remove.isError && (
              <p role="alert" className="text-sm text-rose-700">
                {getApiErrorMessage(
                  remove.error,
                  "Unable to delete the customer.",
                )}
              </p>
            )}
            <DialogFooter className="-mx-6 -mb-6 px-6">
              <Button
                type="button"
                variant="outline"
                disabled={remove.isPending}
                onClick={closeDialog}
              >
                Keep customer
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(undefined, {
                    onSuccess: () => {
                      toast.success("Customer deleted");
                      void navigate("/customers", { replace: true });
                    },
                  })
                }
              >
                {remove.isPending ? "Deleting…" : "Delete customer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
