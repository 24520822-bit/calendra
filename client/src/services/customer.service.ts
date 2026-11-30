import type { ApiResponse, PaginationMeta } from "@/models/api.model";
import type { Customer, CustomerInput } from "@/models/contact.model";
import { api } from "./api";

export async function listCustomers(
  keyword: string,
  page: number,
  signal: AbortSignal,
) {
  const { data } = await api.get<
    ApiResponse<Customer[]> & { meta: PaginationMeta }
  >("/customers", {
    params: { keyword, page },
    signal,
  });
  return data;
}

export async function getCustomer(id: number, signal: AbortSignal) {
  const response = await api.get<ApiResponse<Customer>>(`/customers/${id}`, {
    signal,
  });
  return response.data.data;
}

export async function createCustomer(input: CustomerInput) {
  const response = await api.post<ApiResponse<Customer>>("/customers", input);
  return response.data.data;
}

export async function updateCustomer(id: number, input: CustomerInput) {
  const response = await api.put<ApiResponse<Customer>>(
    `/customers/${id}`,
    input,
  );
  return response.data.data;
}

export async function deleteCustomer(id: number) {
  await api.delete(`/customers/${id}`);
}
