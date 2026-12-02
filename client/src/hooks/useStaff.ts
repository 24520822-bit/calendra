import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/query-keys";
import { createStaff, deleteStaff, listStaff } from "@/services/staff.service";

export function useStaff() {
  return useQuery({
    queryKey: QUERY_KEYS.staff,
    queryFn: ({ signal }) => listStaff(signal),
  });
}

export function useDeleteStaff() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteStaff,
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.staff }),
  });
}

export function useCreateStaff() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createStaff,
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.staff }),
  });
}
