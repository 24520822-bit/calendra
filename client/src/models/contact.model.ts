export interface Contact {
  id: number;
  name: string;
  phone: string;
}

export type ContactInput = Omit<Contact, "id">;

export interface Customer extends Contact {
  note: string | null;
}

export type CustomerInput = Omit<Customer, "id">;
