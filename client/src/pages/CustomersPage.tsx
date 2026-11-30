import { useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ContactRound,
  Plus,
  Search,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateCustomer, useCustomers } from "@/hooks/useCustomers";
import { getApiErrorMessage } from "@/services/api";

export default function CustomersPage() {
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const keyword = params.get("keyword") ?? "";
  const requestedPage = Number(params.get("page") ?? "1");
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const customers = useCustomers(keyword, page);
  const add = useCreateCustomer();
  const meta = customers.data?.meta;

  function showPage(nextPage: number, search = keyword) {
    const next = new URLSearchParams();
    if (search) next.set("keyword", search);
    if (nextPage > 1) next.set("page", String(nextPage));
    setParams(next);
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = new FormData(event.currentTarget).get("keyword");
    showPage(1, typeof input === "string" ? input.trim() : "");
  }

  function closeDialog() {
    setAdding(false);
    add.reset();
  }

  return (
    <>
      <DirectoryHeader
        title="Customers"
        description="Find and manage customer contact details."
        action={
          <Button
            className="h-10 px-4"
            type="button"
            onClick={() => setAdding(true)}
          >
            <Plus aria-hidden="true" /> Add customer
          </Button>
        }
      />
      <section
        aria-label="Customer directory"
        className="overflow-hidden rounded-2xl border bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:px-5">
          <form
            role="search"
            aria-label="Customer search"
            onSubmit={search}
            className="flex w-full max-w-lg min-w-0 flex-wrap gap-2 sm:flex-nowrap"
          >
            <div className="relative min-w-36 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <Input
                key={keyword}
                defaultValue={keyword}
                name="keyword"
                type="search"
                aria-label="Search by name or phone"
                placeholder="Search by name or phone"
                className="h-10 bg-white pl-9"
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className="h-10 bg-white px-3"
            >
              Search
            </Button>
            {keyword && (
              <Button
                type="button"
                variant="ghost"
                className="h-10"
                onClick={() => showPage(1, "")}
              >
                Clear
              </Button>
            )}
          </form>
          {meta && (
            <p
              className="text-sm tabular-nums text-slate-600"
              aria-live="polite"
            >
              {meta.total} {meta.total === 1 ? "customer" : "customers"}
            </p>
          )}
        </div>

        {customers.isPending ? (
          <LoadingState label="Loading customers…" />
        ) : customers.isError ? (
          <ErrorState
            message={getApiErrorMessage(
              customers.error,
              "Unable to load customers.",
            )}
            retry={() => {
              void customers.refetch();
            }}
          />
        ) : customers.data.data.length === 0 ? (
          <EmptyState
            icon={ContactRound}
            title={
              keyword
                ? "No matching customers"
                : meta && meta.total > 0
                  ? "No customers on this page"
                  : "No customers yet"
            }
            description={
              meta && meta.total > 0
                ? "Choose a different page to see results."
                : keyword
                  ? "Try a different name or phone number."
                  : "Add a customer to start your directory."
            }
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
              {customers.data.data.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="py-3 pr-2 pl-4 whitespace-normal sm:pl-5">
                    <Link
                      to={`/customers/${customer.id}`}
                      className="flex items-center gap-3 font-medium wrap-anywhere hover:text-brand"
                    >
                      <span className="hidden sm:block">
                        <ContactAvatar name={customer.name} />
                      </span>
                      <span className="min-w-0">{customer.name}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="px-4 tabular-nums text-slate-700 sm:px-5">
                    {customer.phone}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {meta && (meta.totalPages > 1 || page > 1) && (
          <nav
            aria-label="Customer pages"
            className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5"
          >
            <span className="text-sm text-slate-600">
              Page {page} of {Math.max(meta.totalPages, 1)}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={page === 1}
                onClick={() =>
                  showPage(Math.min(page - 1, Math.max(meta.totalPages, 1)))
                }
              >
                <ChevronLeft aria-hidden="true" /> Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={page >= meta.totalPages}
                onClick={() => showPage(page + 1)}
              >
                Next <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </nav>
        )}
      </section>

      {adding && (
        <ContactDialog
          title="Add customer"
          description="Enter the customer’s contact details."
          submitLabel="Add customer"
          includeNote
          pending={add.isPending}
          error={
            add.isError
              ? getApiErrorMessage(add.error, "Unable to add the customer.")
              : null
          }
          onClose={closeDialog}
          onSubmit={({ name, phone, note }) =>
            add.mutate(
              { name, phone, note: note || null },
              {
                onSuccess: () => {
                  closeDialog();
                  showPage(1, "");
                  toast.success("Customer added");
                },
              },
            )
          }
        />
      )}
    </>
  );
}
