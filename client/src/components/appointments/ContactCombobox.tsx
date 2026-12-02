import { useState, type Ref } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { ChevronDown } from "lucide-react";

import { Label } from "@/components/ui/label";
import { useCustomer, useCustomerOptions } from "@/hooks/useCustomers";
import { useStaff } from "@/hooks/useStaff";
import type { Contact } from "@/models/contact.model";

function maskPhone(phone: string) {
  return (
    phone.slice(0, 2) +
    "*".repeat(Math.max(0, phone.length - 5)) +
    phone.slice(-3)
  );
}

export default function ContactCombobox({
  kind,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  invalid,
  describedBy,
}: {
  kind: "customer" | "staff";
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLInputElement>;
  invalid: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<Contact | null>(null);
  const isCustomer = kind === "customer";
  const label = isCustomer ? "Customer" : "Staff member";
  const keyword = search.trim();
  const selectedId = Number(value);
  const customers = useCustomerOptions(keyword, isCustomer && open);
  const customer = useCustomer(selectedId, isCustomer && selectedId > 0);
  const staff = useStaff();
  const directory = staff.data ?? [];
  const resolved = isCustomer
    ? customer.data
    : directory.find((person) => person.id === selectedId);
  const selected = resolved ?? (picked?.id === selectedId ? picked : null);
  const options: Contact[] = isCustomer
    ? (customers.data?.pages.flatMap((page) => page.data) ?? [])
    : directory.filter(
        (person) =>
          person.name.toLowerCase().includes(keyword.toLowerCase()) ||
          person.phone.includes(keyword),
      );
  const results = isCustomer ? customers : staff;

  function loadMore() {
    if (
      isCustomer &&
      customers.hasNextPage &&
      !customers.isFetchingNextPage &&
      !customers.isFetchNextPageError
    ) {
      void customers.fetchNextPage();
    }
  }

  return (
    <Combobox.Root<Contact>
      items={options}
      value={selected ?? null}
      inputValue={open ? search : (selected?.name ?? "")}
      onValueChange={(contact) => {
        setPicked(contact);
        onChange(contact ? String(contact.id) : "");
      }}
      onInputValueChange={(text, details) => {
        if (details.reason === "input-change") setSearch(text);
      }}
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setSearch("");
        if (nextOpen && !isCustomer && staff.isError) void staff.refetch();
      }}
      onItemHighlighted={(contact) => {
        if (contact && contact.id === options.at(-1)?.id) loadMore();
      }}
      itemToStringLabel={(contact) => contact.name}
      isItemEqualToValue={(a, b) => a.id === b.id}
      filter={null}
      openOnInputClick
    >
      <Label htmlFor={id}>{label}</Label>
      <Combobox.InputGroup className="relative">
        <Combobox.Input
          id={id}
          ref={inputRef}
          onBlur={onBlur}
          aria-required="true"
          aria-invalid={invalid}
          aria-describedby={describedBy}
          autoComplete="off"
          placeholder={
            open ? "Search by name or phone" : `Choose a ${label.toLowerCase()}`
          }
          className="schedule-select pr-10!"
        />
        <Combobox.Trigger
          type="button"
          aria-label={`Show ${label.toLowerCase()} options`}
          className="absolute inset-y-0 right-0 grid w-9 place-items-center rounded-r-lg text-slate-600 focus-visible:outline-2 focus-visible:outline-brand"
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </Combobox.Trigger>
      </Combobox.InputGroup>
      <Combobox.Portal>
        <Combobox.Positioner
          sideOffset={4}
          className="z-[60] w-[var(--anchor-width)]"
        >
          <Combobox.Popup className="overflow-hidden rounded-lg border bg-white shadow-lg">
            <Combobox.List
              className="max-h-[min(14rem,var(--available-height))] overflow-y-auto"
              onScroll={(event) => {
                const list = event.currentTarget;
                if (list.scrollHeight - list.scrollTop - list.clientHeight < 48)
                  loadMore();
              }}
            >
              {(contact: Contact) => (
                <Combobox.Item
                  key={contact.id}
                  value={contact}
                  className="cursor-pointer px-3 py-2 text-sm wrap-anywhere data-highlighted:bg-indigo-50 data-selected:font-semibold"
                >
                  <span className="block">{contact.name}</span>
                  <span className="block font-mono text-xs text-slate-600">
                    {maskPhone(contact.phone)}
                  </span>
                </Combobox.Item>
              )}
            </Combobox.List>
            <Combobox.Status className="empty:hidden px-3 py-2 text-sm text-slate-600">
              {results.isPending || (isCustomer && customers.isFetchingNextPage)
                ? "Loading contacts…"
                : isCustomer && customers.isFetchNextPageError
                  ? "Unable to load more results. Refine your search or reopen the list."
                  : results.isError
                    ? "Unable to load contacts. Reopen the list to retry."
                    : options.length === 0
                      ? "No matching contacts."
                      : null}
            </Combobox.Status>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
