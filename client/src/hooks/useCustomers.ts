import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/query-keys";
import type { CustomerInput } from "@/models/contact.model";
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
} from "@/services/customer.service";

export function useCustomers(keyword: string, page: number) {
  return useQuery({
    queryKey: [...QUERY_KEYS.customers, keyword, page],
    queryFn: ({ signal }) => listCustomers(keyword, page, signal),
  });
}

export function useCustomer(id: number, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.customer(id),
    queryFn: ({ signal }) => getCustomer(id, signal),
    enabled,
  });
}

export function useCustomerOptions(keyword: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: [...QUERY_KEYS.customers, "options", keyword],
    queryFn: ({ pageParam, signal }) =>
      listCustomers(keyword, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page < meta.totalPages ? meta.page + 1 : undefined,
    enabled,
  });
}

export function useCreateCustomer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () =>
      client.invalidateQueries({ queryKey: QUERY_KEYS.customers }),
  });
}

export function useUpdateCustomer(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CustomerInput) => updateCustomer(id, input),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: QUERY_KEYS.customers }),
        client.invalidateQueries({ queryKey: QUERY_KEYS.customer(id) }),
      ]);
    },
  });
}

export function useDeleteCustomer(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => deleteCustomer(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: QUERY_KEYS.customers });
    },
  });
}
