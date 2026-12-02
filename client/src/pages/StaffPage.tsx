import { useState } from "react";
import { Plus, Trash2, UsersRound } from "lucide-react";
import { toast } from "sonner";

import ContactAvatar from "@/components/common/ContactAvatar";
import ContactDialog from "@/components/common/ContactDialog";
import DirectoryHeader from "@/components/common/DirectoryHeader";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/DirectoryState";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DEMO_ADMIN_NAME } from "@/constants/app.constants";
import { useAuth } from "@/contexts/auth.context";
import type { Contact } from "@/models/contact.model";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateStaff, useDeleteStaff, useStaff } from "@/hooks/useStaff";
import { getApiErrorMessage } from "@/services/api";

export default function StaffPage() {
  const canDelete = useAuth().user?.name === DEMO_ADMIN_NAME;
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Contact | null>(null);
  const staff = useStaff();
  const add = useCreateStaff();
  const remove = useDeleteStaff();

  function closeDelete() {
    setDeleting(null);
    remove.reset();
  }

  function closeDialog() {
    setAdding(false);
    add.reset();
  }

  return (
    <>
      <DirectoryHeader
        title="Staff"
        description="View and add staff members who can handle appointments."
        action={
          <Button
            type="button"
            className="h-10 px-4"
            onClick={() => setAdding(true)}
          >
            <Plus aria-hidden="true" /> Add staff member
          </Button>
        }
      />
      <section
        aria-label="Staff directory"
        className="overflow-hidden rounded-2xl border bg-white"
      >
        {staff.isPending ? (
          <LoadingState label="Loading staff…" />
        ) : staff.isError ? (
          <ErrorState
            message={getApiErrorMessage(staff.error, "Unable to load staff.")}
            retry={() => {
              void staff.refetch();
            }}
          />
        ) : staff.data.length === 0 ? (
          <EmptyState
            icon={UsersRound}
            title="No staff members yet"
            description="Add a staff member to start your directory."
          />
        ) : (
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="px-4 text-slate-600 sm:px-5">
                  Name
                </TableHead>
                <TableHead className="px-4 text-slate-600 sm:px-5">
                  Phone
                </TableHead>
                {canDelete && (
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.data.map(({ id, name, phone }) => (
                <TableRow key={id}>
                  <TableCell className="px-4 py-3 whitespace-normal sm:px-5">
                    <div className="flex items-center gap-3 font-medium wrap-anywhere">
                      <span className="hidden sm:block">
                        <ContactAvatar name={name} />
                      </span>
                      <span className="min-w-0">{name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 tabular-nums text-slate-700 sm:px-5">
                    {phone}
                  </TableCell>
                  {canDelete && (
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        aria-label={`Delete ${name}`}
                        onClick={() => setDeleting({ id, name, phone })}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      {canDelete && deleting && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !remove.isPending) closeDelete();
          }}
        >
          <DialogContent
            className="bg-white p-6"
            showCloseButton={!remove.isPending}
          >
            <DialogHeader>
              <DialogTitle>Delete staff member?</DialogTitle>
              <DialogDescription className="wrap-anywhere">
                This permanently removes {deleting.name}. Staff with appointment
                history are protected from deletion.
              </DialogDescription>
            </DialogHeader>
            {remove.isError && (
              <p role="alert" className="text-sm text-rose-700">
                {getApiErrorMessage(
                  remove.error,
                  "Unable to delete the staff member.",
                )}
              </p>
            )}
            <DialogFooter className="-mx-6 -mb-6 px-6">
              <Button
                type="button"
                variant="outline"
                disabled={remove.isPending}
                onClick={closeDelete}
              >
                Keep staff member
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(deleting.id, {
                    onSuccess: () => {
                      closeDelete();
                      toast.success("Staff member deleted");
                    },
                  })
                }
              >
                {remove.isPending ? "Deleting…" : "Delete staff member"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {adding && (
        <ContactDialog
          title="Add staff member"
          description="Enter the staff member’s contact details."
          submitLabel="Add staff member"
          pending={add.isPending}
          error={
            add.isError
              ? getApiErrorMessage(add.error, "Unable to add the staff member.")
              : null
          }
          onClose={closeDialog}
          onSubmit={(input) =>
            add.mutate(input, {
              onSuccess: () => {
                closeDialog();
                toast.success("Staff member added");
              },
            })
          }
        />
      )}
    </>
  );
}
