import type { ApiResponse } from "@/models/api.model";
import type { Contact, ContactInput } from "@/models/contact.model";
import { api } from "./api";

export async function listStaff(signal: AbortSignal) {
  const response = await api.get<ApiResponse<Contact[]>>("/staff", { signal });
  return response.data.data;
}

export async function createStaff({ name, phone }: ContactInput) {
  const response = await api.post<ApiResponse<Contact>>("/staff", {
    name,
    phone,
  });
  return response.data.data;
}

export async function deleteStaff(id: number) {
  await api.delete(`/staff/${id}`);
}
