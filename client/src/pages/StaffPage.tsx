import { useState } from "react";
import { Plus, UsersRound } from "lucide-react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateStaff, useStaff } from "@/hooks/useStaff";
import { getApiErrorMessage } from "@/services/api";

export default function StaffPage() {
  const [adding, setAdding] = useState(false);
  const staff = useStaff();
  const add = useCreateStaff();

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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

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
